import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { Hono } from "hono";
import { alertNewOrder } from "../../alerts/alertOwner.ts";
import { requireCustomer } from "../../auth/requireCustomer.ts";
import { db } from "../../db/client.ts";
import { deliveryPrices, orderItems, orders } from "../../db/schema.ts";
import { createUploadLink } from "../../storage.ts";
import { checkCart } from "./checkCart.ts";
import { checkUpload } from "./checkUpload.ts";
import { findAreaProblem } from "./findAreaProblem.ts";
import { paymentRoutes } from "./payment.ts";
import { readCart } from "./readCart.ts";
import { listPictures, readPictures } from "./readPictures.ts";
import { priceDesigns } from "./priceDesigns.ts";
import { ownDesignName, saveDesigns } from "./saveDesigns.ts";

export const orderRoutes = new Hono()
  .route("/", paymentRoutes)
  // Step 1: the browser asks where to send each picture.
  .post("/pictures", checkUpload, async (c) => {
    const { fileType, sizeBytes } = c.req.valid("json");
    const fileKey = `customer-pictures/${randomUUID()}`;
    const uploadUrl = await createUploadLink(fileKey, fileType, sizeBytes);
    return c.json({ fileKey, uploadUrl }, 201);
  })
  // Step 2: with the pictures in storage, it sends the whole cart. Shirts from
  // the shop and the customer's own designs become one order with one total.
  // The name, phone and address come from the signed-in customer's account.
  .post("/cart", requireCustomer, checkCart, async (c) => {
    const { id, name, ...contact } = c.get("customer");
    const { note, shirts, designs, totalEtb } = c.req.valid("json");

    const cart = await readCart(shirts);
    if ("error" in cart) return c.json({ error: cart.error }, 409);

    const pricedDesigns = await priceDesigns(designs);
    const realTotalEtb = [...cart.items, ...pricedDesigns].reduce(
      (sum, item) => sum + item.quantity * item.unitPriceEtb,
      0,
    );
    if (realTotalEtb !== totalEtb) {
      const error =
        "A price has just changed. Wait a minute, then reload this page to see the new total.";
      return c.json({ error }, 409);
    }

    for (const { size, prints } of designs) {
      const problem = await findAreaProblem(size, prints);
      if (problem) return c.json({ error: problem }, 409);
    }
    const files = await readPictures(designs.flatMap(listPictures));
    if (!files) {
      const error = "A picture did not arrive. Please send your order again.";
      return c.json({ error }, 400);
    }

    // Saved with the order, so a later change never changes what they agreed to.
    const [delivery] = await db
      .select({ priceEtb: deliveryPrices.priceEtb })
      .from(deliveryPrices)
      .where(eq(deliveryPrices.subCity, contact.subCity));
    const deliveryFeeEtb = delivery?.priceEtb ?? null;

    const sentOrder = await db.transaction(async (tx) => {
      const [order] = await tx
        .insert(orders)
        .values({ customerName: name, ...contact, note, deliveryFeeEtb })
        .returning();
      if (!order) throw new Error("The order was not saved");

      if (cart.items.length > 0) {
        await tx
          .insert(orderItems)
          .values(cart.items.map((item) => ({ ...item, orderId: order.id })));
      }
      if (pricedDesigns.length > 0) {
        await saveDesigns(tx, order.id, pricedDesigns, files);
      }
      return { id: order.id, orderNumber: order.orderNumber };
    });

    alertNewOrder({
      orderNumber: sentOrder.orderNumber,
      ...contact,
      totalEtb,
      items: [
        ...cart.items,
        ...pricedDesigns.map((design) => ({
          ...design,
          shirtName: ownDesignName,
        })),
      ],
    });
    return c.json(sentOrder, 201);
  });
