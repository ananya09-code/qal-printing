import { Hono } from "hono";
import { readPrices } from "./readPrices.ts";

// The prices that don't belong to one shirt in the shop
export const priceRoutes = new Hono().get("/", async (c) =>
  c.json(await readPrices(), 200, {
    // The same one-minute cache as the shirts
    "Cache-Control": "public, max-age=0, s-maxage=60",
  }),
);
