import { Hono } from "hono";
import { db } from "../../db/client.ts";
import { prices, shirts } from "../../db/schema.ts";
import { readPrices } from "../readPrices.ts";
import { checkPrices, checkShopPrice } from "./checkPrices.ts";

// Orders keep a copy of the price they were placed at, so they never change.
export const adminPriceRoutes = new Hono()
  .get("/", async (c) => c.json(await readPrices(), 200))
  .put("/", checkPrices, async (c) => {
    const changed = c.req.valid("json");
    await db
      .insert(prices)
      .values(changed)
      .onConflictDoUpdate({ target: prices.id, set: changed });
    return c.json(changed, 200);
  })
  // Gives every shirt in the shop the same price, hidden ones too.
  .put("/shirts", checkShopPrice, async (c) => {
    const changed = await db
      .update(shirts)
      .set(c.req.valid("json"))
      .returning({ id: shirts.id });
    return c.json({ shirtCount: changed.length }, 200);
  });
