import { randomUUID } from "node:crypto";
import { Hono } from "hono";
import { db } from "../../db/client.ts";
import {
  orderItemPrints,
  orderItems,
  orders,
  pictures,
} from "../../db/schema.ts";
import { createUploadLink } from "../../storage.ts";
import { checkCart } from "./checkCart.ts";
import { checkOrder } from "./checkOrder.ts";
import { checkUpload } from "./checkUpload.ts";
import { findAreaProblem } from "./findAreaProblem.ts";
import { paymentRoutes } from "./payment.ts";
import { readCart } from "./readCart.ts";
import { readPictures } from "./readPictures.ts";

// The shirt that customers put their own picture on
const customShirt = { shirtName: "Your own design", unitPriceEtb: 1200 };

export const orderRoutes = new Hono()
  .route("/", paymentRoutes)
  // Step 1: the browser asks where to send each picture.
  .post("/pictures", checkUpload, async (c) => {
    const { fileType, sizeBytes } = c.req.valid("json");
    const fileKey = `customer-pictures/${randomUUID()}`;
    const uploadUrl = await createUploadLink(fileKey, fileType, sizeBytes);
    return c.json({ fileKey, uploadUrl }, 201);
  })
  // Step 2: with the pictures in storage, it sends the order.
  .post("/", checkOrder, async (c) => {
    const { customer, shirt, preview, prints } = c.req.valid("json");

    const problem = await findAreaProblem(shirt.size, prints);
    if (problem) return c.json({ error: problem }, 409);

    const files = await readPictures([
      preview,
      ...prints.flatMap(({ picture, original }) =>
        original ? [picture, original] : [picture],
      ),
    ]);
    if (!files) {
      const error = "A picture did not arrive. Please send your design again.";
      return c.json({ error }, 400);
    }

    const sentOrder = await db.transaction(async (tx) => {
      const saved = await tx.insert(pictures).values(files).returning();
      const idOf = ({ fileKey }: { fileKey: string }) => {
        const picture = saved.find((row) => row.fileKey === fileKey);
        if (!picture) throw new Error("A picture was not saved");
        return picture.id;
      };

      const [order] = await tx.insert(orders).values(customer).returning();
      if (!order) throw new Error("The order was not saved");

      const [item] = await tx
        .insert(orderItems)
        .values({
          ...shirt,
          ...customShirt,
          orderId: order.id,
          previewId: idOf(preview),
        })
        .returning();
      if (!item) throw new Error("The shirt was not saved");

      await tx.insert(orderItemPrints).values(
        prints.map(({ picture, original, ...placement }) => ({
          ...placement,
          orderItemId: item.id,
          pictureId: idOf(picture),
          originalId: original && idOf(original),
        })),
      );
      return { id: order.id, orderNumber: order.orderNumber };
    });

    return c.json(sentOrder, 201);
  })
  // Ready-made shirts from the cart. Their pictures are already in storage.
  .post("/cart", checkCart, async (c) => {
    const { customer, shirts, totalEtb } = c.req.valid("json");

    const cart = await readCart(shirts, totalEtb);
    if ("error" in cart) return c.json({ error: cart.error }, 409);

    const sentOrder = await db.transaction(async (tx) => {
      const [order] = await tx.insert(orders).values(customer).returning();
      if (!order) throw new Error("The order was not saved");

      await tx
        .insert(orderItems)
        .values(cart.items.map((item) => ({ ...item, orderId: order.id })));
      return { id: order.id, orderNumber: order.orderNumber };
    });

    return c.json(sentOrder, 201);
  });
