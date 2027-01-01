import { eq } from "drizzle-orm";
import { Hono } from "hono";
import { db } from "../../db/client.ts";
import { prices, shirts } from "../../db/schema.ts";
import { readPrices } from "../readPrices.ts";
import { checkOldPrices, checkPrices, checkShopPrice } from "./checkPrices.ts";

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
  // Gives every shirt in the shop the same price, hidden ones too. Answers the
  // prices from before, so the owner can take it back.
  .put("/shirts", checkShopPrice, async (c) => {
    const change = c.req.valid("json");
    const before = await db.transaction(async (tx) => {
      const rows = await tx
        .select({ id: shirts.id, priceEtb: shirts.priceEtb })
        .from(shirts)
        .for("update");
      await tx.update(shirts).set(change);
      return rows;
    });
    return c.json(before, 200);
  })
  .put("/shirts/undo", checkOldPrices, async (c) => {
    await db.transaction(async (tx) => {
      for (const { id, priceEtb } of c.req.valid("json")) {
        await tx.update(shirts).set({ priceEtb }).where(eq(shirts.id, id));
      }
    });
    return c.json({ ok: true }, 200);
  });
