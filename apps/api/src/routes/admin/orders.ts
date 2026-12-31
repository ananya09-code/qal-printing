import { desc, eq, inArray } from "drizzle-orm";
import { Hono } from "hono";
import { db } from "../../db/client.ts";
import {
  orderItemPrints,
  orderItems,
  orders,
  pictures,
} from "../../db/schema.ts";
import { createReadLink } from "../../storage.ts";

const newestOrders = 100;

export const adminOrderRoutes = new Hono()
  // Each order with its shirts, and each shirt with its prints.
  .get("/", async (c) => {
    const orderRows = await db
      .select()
      .from(orders)
      .orderBy(desc(orders.orderNumber))
      .limit(newestOrders);
    const itemRows = await db
      .select()
      .from(orderItems)
      .where(
        inArray(
          orderItems.orderId,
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

    const list = orderRows.map((order) => ({
      ...order,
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
