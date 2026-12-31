import { eq, sql } from "drizzle-orm";
import { Hono } from "hono";
import { validator } from "hono/validator";
import { alertPayment } from "../../alerts/alertOwner.ts";
import { db } from "../../db/client.ts";
import { orderItems, orders, payments } from "../../db/schema.ts";
import { env } from "../../env.ts";
import { checkReceipt } from "../../payments/checkReceipt.ts";
import { readReceiptNo } from "../../payments/readReceiptNo.ts";
import { savePayment } from "../../payments/savePayment.ts";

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
// someone with the page's link can see it. Leave out the customer's details.
async function readPaymentPage(orderId: string) {
  const [order] = await db.select().from(orders).where(eq(orders.id, orderId));
  if (!order) return null;

  const items = await db
    .select()
    .from(orderItems)
    .where(eq(orderItems.orderId, orderId));
  const [payment] = await db
    .select({
      receiptNo: payments.receiptNo,
      problem: payments.problem,
      paidEtb: payments.paidEtb,
    })
    .from(payments)
    .where(eq(payments.orderId, orderId));

  return {
    orderNumber: order.orderNumber,
    // Without delivery
    totalEtb: items.reduce(
      (sum, item) => sum + item.quantity * item.unitPriceEtb,
      0,
    ),
    isPaid: order.isPaid,
    isCancelled: order.status === "cancelled",
    // Null until the owner's account is set up
    payTo,
    payment: payment ?? null,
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
            amountEtb: page.totalEtb,
            orderedAt: order.orderedAt,
          })
        : ({ receiptNo, problem: "not_checked", paidEtb: null } as const);
    const saved = await savePayment(id, checked);
    if (saved && order.tries <= maxAlerts) alertPayment(page, saved);

    const updated = await readPaymentPage(id);
    if (!updated) return c.json({ error: "Order not found." }, 404);
    return c.json(updated, 200);
  });
