import { and, count, desc, eq, isNotNull, sql } from "drizzle-orm";
import { Hono } from "hono";
import { validator } from "hono/validator";
import { alertPayment, alertPaymentPicture } from "../../alerts/alertOwner.ts";
import { db } from "../../db/client.ts";
import {
  orderItems,
  orders,
  paymentPictures,
  payments,
} from "../../db/schema.ts";
import { env } from "../../env.ts";
import { checkReceipt } from "../../payments/checkReceipt.ts";
import {
  addUp,
  isForOwner,
  isOpen,
  readPaidEtb,
  roundEtb,
} from "../../payments/orderMoney.ts";
import { readReceiptNo } from "../../payments/readReceiptNo.ts";
import {
  maxPaymentPictures,
  savePaymentPicture,
  startPaymentPicture,
} from "../../payments/paymentPictures.ts";
import { savePayment } from "../../payments/savePayment.ts";
import { checkPaymentPicture } from "./checkPaymentPicture.ts";

// Each check can cost money. After these, the owner checks by hand.
const maxChecks = 5;
// After these, new numbers are saved but the owner gets no more alerts, so nobody
// can fill the owner's Telegram.
const maxAlerts = 10;

const payTo =
  env.TELEBIRR_NAME && env.TELEBIRR_NUMBER
    ? { name: env.TELEBIRR_NAME, number: env.TELEBIRR_NUMBER }
    : null;

const checkReceiptNo = validator("json", (body, c) => {
  const receiptNo = readReceiptNo(body?.receiptNo);
  if (!receiptNo) {
    const error =
      "This is not a Telebirr transaction number. It has 10 letters and numbers, and it is in the message from Telebirr.";
    return c.json({ error }, 400);
  }
  return { receiptNo };
});

// What the customer's payment page shows. The order's id is random, so only
// someone with the page's link can see it. Leave out the customer's details, and
// only say how many payment pictures there are, never which.
async function readPaymentPage(orderId: string) {
  const [order] = await db.select().from(orders).where(eq(orders.id, orderId));
  if (!order) return null;

  const items = await db
    .select()
    .from(orderItems)
    .where(eq(orderItems.orderId, orderId));
  const sent = await db
    .select()
    .from(payments)
    .where(eq(payments.orderId, orderId))
    .orderBy(desc(payments.createdAt));
  // What the customer still waits for or has to fix. One that waits for the owner
  // comes first. Payments that counted are in paidEtb.
  const payment =
    sent.find((row) => isOpen(row) && isForOwner(row)) ??
    sent.find((row) => isOpen(row) || row.isRefused);
  const [pictures] = await db
    .select({ count: count() })
    .from(paymentPictures)
    .where(
      and(
        eq(paymentPictures.orderId, orderId),
        isNotNull(paymentPictures.fileType),
      ),
    );
  const pictureCount = pictures?.count ?? 0;
  const totalEtb = addUp(items);
  const paidEtb = readPaidEtb(order, totalEtb);

  return {
    orderNumber: order.orderNumber,
    // Without delivery
    totalEtb,
    // What we have, and what is missing. Never below 0.
    paidEtb,
    leftEtb: Math.max(0, roundEtb(totalEtb - paidEtb)),
    tooMuchEtb: Math.max(0, roundEtb(paidEtb - totalEtb)),
    deliveryFeeEtb: order.deliveryFeeEtb,
    isPaid: order.isPaid,
    isCancelled: order.status === "cancelled",
    // Null until the owner's account is set up
    payTo,
    payment: payment
      ? {
          receiptNo: payment.receiptNo,
          problem: payment.problem,
          isRefused: payment.isRefused,
          // We look at it now, so the customer has done their part.
          isChecking: isOpen(payment) && isForOwner(payment),
        }
      : null,
    pictureCount,
    canAddPicture:
      payTo !== null &&
      !order.isPaid &&
      order.status !== "cancelled" &&
      pictureCount < maxPaymentPictures,
  };
}

// Counts the try first, so sending many at once can't pass the limits.
async function countTry(orderId: string) {
  const [order] = await db
    .update(orders)
    .set({ paymentChecks: sql`${orders.paymentChecks} + 1` })
    .where(eq(orders.id, orderId))
    .returning({ tries: orders.paymentChecks, orderedAt: orders.createdAt });
  return order;
}

export const paymentRoutes = new Hono()
  .get("/:id{[0-9a-f-]{36}}/payment", async (c) => {
    const page = await readPaymentPage(c.req.param("id"));
    if (!page) return c.json({ error: "Order not found." }, 404);
    return c.json(page, 200);
  })
  // The customer paid, and sends the transaction number.
  .post("/:id{[0-9a-f-]{36}}/payment", checkReceiptNo, async (c) => {
    const id = c.req.param("id");
    const { receiptNo } = c.req.valid("json");

    const page = await readPaymentPage(id);
    if (!page) return c.json({ error: "Order not found." }, 404);
    if (page.isPaid) return c.json(page, 200);
    if (page.isCancelled || !page.payTo) {
      return c.json({ error: "This order can't be paid here." }, 409);
    }

    const order = await countTry(id);
    if (!order) return c.json({ error: "Order not found." }, 404);
    const checked =
      order.tries <= maxChecks
        ? await checkReceipt(receiptNo, {
            receiverName: page.payTo.name,
            receiverAccount: page.payTo.number,
            amountEtb: page.leftEtb,
            orderedAt: order.orderedAt,
          })
        : ({ receiptNo, problem: "not_checked", paidEtb: null } as const);
    const saved = await savePayment(id, checked);

    const updated = await readPaymentPage(id);
    if (!updated) return c.json({ error: "Order not found." }, 404);
    if (saved && order.tries <= maxAlerts) alertPayment(updated, saved);
    return c.json(updated, 200);
  })
  // The check failed or the customer can't find the number, so they add a
  // screenshot or receipt for the owner.
  // Step 1: the browser asks where to send it.
  .post(
    "/:id{[0-9a-f-]{36}}/payment/pictures",
    checkPaymentPicture,
    async (c) => {
      const id = c.req.param("id");
      const { fileType, sizeBytes } = c.req.valid("json");

      const page = await readPaymentPage(id);
      if (!page) return c.json({ error: "Order not found." }, 404);
      const upload = page.canAddPicture
        ? await startPaymentPicture(id, fileType, sizeBytes)
        : null;
      if (!upload) {
        const error = "You can't add more pictures to this order.";
        return c.json({ error }, 409);
      }
      return c.json(upload, 201);
    },
  )
  // Step 2: the picture is in storage. It never marks the order as paid, because
  // screenshots are easy to fake.
  .post(
    "/:id{[0-9a-f-]{36}}/payment/pictures/:pictureId{[0-9a-f-]{36}}",
    async (c) => {
      const id = c.req.param("id");
      const saved = await savePaymentPicture(id, c.req.param("pictureId"));
      if (saved === "bad_file") {
        const error =
          "This file did not arrive, or it can't be opened. Try another one.";
        return c.json({ error }, 400);
      }

      const page = await readPaymentPage(id);
      if (!page) return c.json({ error: "Order not found." }, 404);
      if (saved === "saved") {
        alertPaymentPicture(page, page.payment?.problem ?? null);
      }
      return c.json(page, 200);
    },
  );
