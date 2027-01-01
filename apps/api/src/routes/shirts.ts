import { and, asc, eq } from "drizzle-orm";
import { Hono } from "hono";
import { db } from "../db/client.ts";
import { shirts } from "../db/schema.ts";

// Vercel keeps the answer for a minute, so most visits don't use the database.
// The owner's changes reach customers within that minute.
const cacheOneMinute = { "Cache-Control": "public, max-age=0, s-maxage=60" };

// What customers see, so hidden shirts are left out.
export const shirtRoutes = new Hono()
  .get("/", async (c) => {
    const rows = await db
      .select()
      .from(shirts)
      .where(eq(shirts.isVisible, true))
      .orderBy(asc(shirts.sortOrder), asc(shirts.createdAt));
    return c.json(rows, 200, cacheOneMinute);
  })
  .get("/:slug", async (c) => {
    const [shirt] = await db
      .select()
      .from(shirts)
      .where(
        and(eq(shirts.slug, c.req.param("slug")), eq(shirts.isVisible, true)),
      );

    if (!shirt) return c.json({ error: "Shirt not found" }, 404);
    return c.json(shirt, 200, cacheOneMinute);
  });
