import { asc, eq } from "drizzle-orm";
import { Hono } from "hono";
import { db } from "../db/client.ts";
import { shirts } from "../db/schema.ts";

export const shirtRoutes = new Hono()
  .get("/", async (c) => {
    const rows = await db.select().from(shirts).orderBy(asc(shirts.name));
    return c.json(rows, 200);
  })
  .get("/:slug", async (c) => {
    const [shirt] = await db
      .select()
      .from(shirts)
      .where(eq(shirts.slug, c.req.param("slug")));

    if (!shirt) return c.json({ error: "Shirt not found" }, 404);
    return c.json(shirt, 200);
  });
