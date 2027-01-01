import { Hono } from "hono";
import { db } from "../../db/client.ts";
import { deliveryPrices, shopSettings } from "../../db/schema.ts";
import { readShop } from "../readShop.ts";
import { checkDeliveryPrices, checkShopSettings } from "./checkShop.ts";
import { deletePictureIfUnused } from "./deletePicture.ts";

export const adminShopRoutes = new Hono()
  // The same as the public one, but never from a cache.
  .get("/", async (c) => c.json(await readShop(), 200))
  .put("/", checkShopSettings, async (c) => {
    const settings = c.req.valid("json");
    const before = await readShop();
    await db.update(shopSettings).set(settings);

    const kept = Object.values(settings.stepPhotos);
    for (const photoId of Object.values(before.stepPhotos)) {
      if (!kept.includes(photoId)) await deletePictureIfUnused(photoId);
    }
    return c.json({ ok: true }, 200);
  })
  // Replaces the whole list. Orders keep the price they were placed at.
  .put("/delivery-prices", checkDeliveryPrices, async (c) => {
    const prices = c.req.valid("json");
    await db.transaction(async (tx) => {
      await tx.delete(deliveryPrices);
      if (prices.length > 0) await tx.insert(deliveryPrices).values(prices);
    });
    return c.json({ ok: true }, 200);
  });
