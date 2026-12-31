import { desc, eq, inArray } from "drizzle-orm";
import { Hono } from "hono";
import { db } from "../../db/client.ts";
import {
  orderItemPrints,
  orderItems,
  orders,
  payments,
  pictures,
} from "../../db/schema.ts";
import { createReadLink } from "../../storage.ts";
import { checkOrderChange } from "./checkOrderChange.ts";

const mostOrders = 300;
const isFinished = inArray(orders.status, ["delivered", "cancelled"]);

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
      .select()
      .from(orderItems)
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
        .filter((row) => row.receiptNo === payment.receiptNo)
        .map((row) => row.orderId);
      const alsoOn = orderRows
        .filter(({ id }) => id !== orderId && sameReceipt.includes(id))
        .map((order) => order.orderNumber);
      return { ...payment, alsoOn };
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
    const [order] = await db
      .update(orders)
      .set(c.req.valid("json"))
      .where(eq(orders.id, c.req.param("id")))
      .returning({ status: orders.status, isPaid: orders.isPaid });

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
  // Downloads the customer's own file, at full quality, to print from.
  .get("/originals/:printId{[0-9a-f-]{36}}", async (c) => {
    const [file] = await db
      .select({
        fileKey: pictures.fileKey,
        fileType: pictures.fileType,
        side: orderItemPrints.side,
        orderNumber: orders.orderNumber,
      })
      .from(orderItemPrints)
      .innerJoin(pictures, eq(pictures.id, orderItemPrints.pictureId))
      .innerJoin(orderItems, eq(orderItems.id, orderItemPrints.orderItemId))
      .innerJoin(orders, eq(orders.id, orderItems.orderId))
      .where(eq(orderItemPrints.id, c.req.param("printId")));

    if (!file) return c.json({ error: "Picture not found." }, 404);
    const ending = file.fileType === "image/png" ? "png" : "jpg";
    const name = `QAL-${file.orderNumber}-${file.side}.${ending}`;
    return c.redirect(await createReadLink(file.fileKey, name));
  });
