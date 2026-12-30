import { desc, eq } from "drizzle-orm";
import { Hono } from "hono";
import { db } from "../../db/client.ts";
import { shirts } from "../../db/schema.ts";
import { checkShirt } from "./checkShirt.ts";

// "Lion of Judah" becomes "lion-of-judah". Amharic letters are kept.
const makeSlug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");

export const adminShirtRoutes = new Hono()
  .get("/", async (c) => {
    const rows = await db.select().from(shirts).orderBy(desc(shirts.createdAt));
    return c.json(rows, 200);
  })
  .post("/", checkShirt, async (c) => {
    const details = c.req.valid("json");
    const [shirt] = await db
      .insert(shirts)
      .values({ ...details, slug: makeSlug(details.name) })
      .onConflictDoNothing({ target: shirts.slug })
      .returning();

    if (!shirt) {
      return c.json(
        { error: "Another shirt has used this name. Pick a different one." },
        409,
      );
    }
    return c.json(shirt, 201);
  })
  // The slug never changes, so shared links to the shirt keep working.
  .put("/:slug", checkShirt, async (c) => {
    const [shirt] = await db
      .update(shirts)
      .set(c.req.valid("json"))
      .where(eq(shirts.slug, c.req.param("slug")))
      .returning();

    if (!shirt) return c.json({ error: "Shirt not found." }, 404);
    return c.json(shirt, 200);
  });
