import { db } from "../db/client.ts";
import { deliveryPrices, shopSettings } from "../db/schema.ts";

// The facts about the shop and the delivery prices. All of it is public.
export async function readShop() {
  const [[saved], delivery] = await Promise.all([
    db.select().from(shopSettings),
    db.select().from(deliveryPrices).orderBy(deliveryPrices.subCity),
  ]);
  if (!saved) throw new Error("The shop_settings table is empty");
  const { id, ...settings } = saved;
  return { ...settings, deliveryPrices: delivery };
}
