import { Hono } from "hono";
import { readShop } from "./readShop.ts";

export const shopRoutes = new Hono().get("/", async (c) =>
  c.json(await readShop(), 200, {
    // The same one-minute cache as the shirts
    "Cache-Control": "public, max-age=0, s-maxage=60",
  }),
);
