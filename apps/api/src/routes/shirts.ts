import { and, asc, eq } from "drizzle-orm";
import { Hono } from "hono";
import { db } from "../db/client.ts";
import { shirts } from "../db/schema.ts";

// What customers see, so hidden shirts are left out.
export const shirtRoutes = new Hono()
  .get("/", async (c) => {
    const rows = await db
      .select()
      .from(shirts)
      .where(eq(shirts.isVisible, true))
      .orderBy(asc(shirts.name));
    return c.json(rows, 200);
  })
  .get("/:slug", async (c) => {
    const [shirt] = await db
      .select()
      .from(shirts)
      .where(
        and(eq(shirts.slug, c.req.param("slug")), eq(shirts.isVisible, true)),
      );

    if (!shirt) return c.json({ error: "Shirt not found" }, 404);
    return c.json(shirt, 200);
  });
