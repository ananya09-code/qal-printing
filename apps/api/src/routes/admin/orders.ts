import {
  and,
  desc,
  eq,
  getTableColumns,
  inArray,
  isNotNull,
  sql,
} from "drizzle-orm";
import type { PgColumn } from "drizzle-orm/pg-core";
import { Hono } from "hono";
import { db } from "../../db/client.ts";
import {
  orderItemPrints,
  orderItems,
  orders,
  paymentPictures,
  payments,
  pictures,
  shirts,
} from "../../db/schema.ts";
import { createReadLink } from "../../storage.ts";
import { checkOrderChange } from "./checkOrderChange.ts";

const mostOrders = 300;

// The day an order reached each step. Going back, after a wrong tap, empties the
// steps that did not happen.
function stepTimes(status: string | undefined) {
  const reached = ["printing", "ready", "delivered"].indexOf(status ?? "");
  if (status === undefined || status === "cancelled") return {};
  const time = (step: number, saved: PgColumn) =>
    reached < step ? null : sql<Date>`coalesce(${saved}, now())`;
  return {
    printingAt: time(0, orders.printingAt),
    readyAt: time(1, orders.readyAt),
    deliveredAt: time(2, orders.deliveredAt),
  };
}

const isFinished = inArray(orders.status, ["delivered", "cancelled"]);

// Without a removed background, both are the same file.
async function createPrintLink(printId: string, version: "print" | "original") {
  const { pictureId, originalId } = orderItemPrints;
  const [file] = await db
    .select({
      fileKey: pictures.fileKey,
      fileType: pictures.fileType,
      side: orderItemPrints.side,
      layer: orderItemPrints.layer,
      orderNumber: orders.orderNumber,
    })
    .from(orderItemPrints)
    .innerJoin(
      pictures,
      eq(
        pictures.id,
        version === "print"
          ? pictureId
          : sql`coalesce(${originalId}, ${pictureId})`,
      ),
    )
    .innerJoin(orderItems, eq(orderItems.id, orderItemPrints.orderItemId))
    .innerJoin(orders, eq(orders.id, orderItems.orderId))
    .where(eq(orderItemPrints.id, printId));
  if (!file) return null;

  const { fileKey, fileType, side, layer, orderNumber } = file;
  const ending = fileType === "image/png" ? "png" : "jpg";
  const name = `QAL-${orderNumber}-${side}-${layer + 1}-${version}.${ending}`;
  return createReadLink(fileKey, name);
}

export const adminOrderRoutes = new Hono()
  // Each order with its shirts, and each shirt with its prints. If there are too
  // many, the oldest finished ones are left out first.
  .get("/", async (c) => {
    const orderRows = await db
      .select()
      .from(orders)
      .orderBy(isFinished, desc(orders.orderNumber))
      .limit(mostOrders);
    orderRows.sort((a, b) => b.orderNumber - a.orderNumber);
    const itemRows = await db
      .select({
        ...getTableColumns(orderItems),
        shirtNameAm: shirts.nameAm,
      })
      .from(orderItems)
      .leftJoin(shirts, eq(shirts.id, orderItems.shirtId))
      .where(
        inArray(
          orderItems.orderId,
          orderRows.map((order) => order.id),
        ),
      );
    const paymentRows = await db
      .select()
      .from(payments)
      .where(
        inArray(
          payments.orderId,
          orderRows.map((order) => order.id),
        ),
      );
    const paymentPictureRows = await db
      .select({
        id: paymentPictures.id,
        orderId: paymentPictures.orderId,
        fileType: paymentPictures.fileType,
      })
      .from(paymentPictures)
      .where(
        and(
          isNotNull(paymentPictures.fileType),
          inArray(
            paymentPictures.orderId,
            orderRows.map((order) => order.id),
          ),
        ),
      )
      .orderBy(paymentPictures.createdAt);
    const printRows = await db
      .select({
        print: orderItemPrints,
        widthPx: pictures.widthPx,
        heightPx: pictures.heightPx,
      })
      .from(orderItemPrints)
      .innerJoin(pictures, eq(pictures.id, orderItemPrints.pictureId))
      .where(
        inArray(
          orderItemPrints.orderItemId,
          itemRows.map((item) => item.id),
        ),
      )
      .orderBy(orderItemPrints.side, orderItemPrints.layer);

    // The payment, with the numbers of other orders that sent the same receipt
    const findPayment = (orderId: string) => {
      const payment = paymentRows.find((row) => row.orderId === orderId);
      if (!payment) return null;
      const sameReceipt = paymentRows
        .filter((row) => row.receiptNo && row.receiptNo === payment.receiptNo)
        .map((row) => row.orderId);
      const alsoOn = orderRows
        .filter(({ id }) => id !== orderId && sameReceipt.includes(id))
        .map((order) => order.orderNumber);
      const pictures = paymentPictureRows.filter(
        (picture) => picture.orderId === orderId,
      );
      return { ...payment, alsoOn, pictures };
    };

    const list = orderRows.map((order) => ({
      ...order,
      payment: findPayment(order.id),
      items: itemRows
        .filter((item) => item.orderId === order.id)
        .map((item) => ({
          ...item,
          prints: printRows
            .filter(({ print }) => print.orderItemId === item.id)
            .map(({ print, ...size }) => ({ ...print, ...size })),
        })),
    }));
    return c.json(list, 200);
  })
  .patch("/:id{[0-9a-f-]{36}}", checkOrderChange, async (c) => {
    const id = c.req.param("id");
    const { isPaymentRefused, isCallMissed, ...change } = c.req.valid("json");

    if (isPaymentRefused !== undefined) {
      await db
        .update(payments)
        .set({ isRefused: isPaymentRefused })
        .where(eq(payments.orderId, id));
    }
    if (isCallMissed !== undefined) {
      const missedCalls = isCallMissed
        ? sql`${orders.missedCalls} + 1`
        : sql`greatest(${orders.missedCalls} - 1, 0)`;
      const lastCalledAt = isCallMissed
        ? new Date()
        : sql`case when ${orders.missedCalls} > 1 then ${orders.lastCalledAt} end`;
      await db
        .update(orders)
        .set({ missedCalls, lastCalledAt })
        .where(eq(orders.id, id));
    }
    if (Object.keys(change).length > 0) {
      await db
        .update(orders)
        .set({ ...change, ...stepTimes(change.status) })
        .where(eq(orders.id, id));
    }
    const [order] = await db
      .select({ status: orders.status, isPaid: orders.isPaid })
      .from(orders)
      .where(eq(orders.id, id));

    if (!order) return c.json({ error: "Order not found." }, 404);
    return c.json(order, 200);
  })
  // The finished shirt, as the customer saw it
  .get("/previews/:itemId{[0-9a-f-]{36}}", async (c) => {
    const [file] = await db
      .select({ fileKey: pictures.fileKey })
      .from(orderItems)
      .innerJoin(pictures, eq(pictures.id, orderItems.previewId))
      .where(eq(orderItems.id, c.req.param("itemId")));

    if (!file) return c.json({ error: "Picture not found." }, 404);
    return c.redirect(await createReadLink(file.fileKey));
  })
  // The customer's screenshot or receipt of the payment
  .get("/payment-pictures/:pictureId{[0-9a-f-]{36}}", async (c) => {
    const [file] = await db
      .select({ fileKey: paymentPictures.fileKey })
      .from(paymentPictures)
      .where(
        and(
          eq(paymentPictures.id, c.req.param("pictureId")),
          isNotNull(paymentPictures.fileType),
        ),
      );

    if (!file) return c.json({ error: "Picture not found." }, 404);
    return c.redirect(await createReadLink(file.fileKey));
  })
  // Downloads the file to print, at full quality.
  .get("/prints/:printId{[0-9a-f-]{36}}", async (c) => {
    const link = await createPrintLink(c.req.param("printId"), "print");
    if (!link) return c.json({ error: "Picture not found." }, 404);
    return c.redirect(link);
  })
  // Downloads the customer's own file, as it was before any change.
  .get("/originals/:printId{[0-9a-f-]{36}}", async (c) => {
    const link = await createPrintLink(c.req.param("printId"), "original");
    if (!link) return c.json({ error: "Picture not found." }, 404);
    return c.redirect(link);
  });
