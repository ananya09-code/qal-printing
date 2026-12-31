import { Hono } from "hono";
import { db } from "../db/client.ts";
import { printAreas } from "../db/schema.ts";

// Sizes the owner has not filled in are left out.
export const printAreaRoutes = new Hono().get("/", async (c) => {
  const rows = await db.select().from(printAreas);
  return c.json(rows, 200, {
    // The same one-minute cache as the shirts
    "Cache-Control": "public, max-age=0, s-maxage=60",
  });
});
