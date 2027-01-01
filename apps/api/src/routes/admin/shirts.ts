import { asc, eq, sql } from "drizzle-orm";
import { Hono } from "hono";
import { db } from "../../db/client.ts";
import { shirts } from "../../db/schema.ts";
import { checkShirt, checkShirtOrder } from "./checkShirt.ts";
import { deletePictureIfUnused } from "./deletePicture.ts";

// "Lion of Judah" becomes "lion-of-judah". Amharic letters are kept.
const makeSlug = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");

type Shirt = typeof shirts.$inferSelect;

const listPhotos = (shirt: Shirt) =>
  [
    shirt.photoId,
    shirt.backPhotoId,
    shirt.closePhotoId,
    shirt.wornPhotoId,
  ].filter((id) => id !== null);

export const adminShirtRoutes = new Hono()
  .get("/", async (c) => {
    const rows = await db
      .select()
      .from(shirts)
      .orderBy(asc(shirts.sortOrder), asc(shirts.createdAt));
    return c.json(rows, 200);
  })
  .post("/", checkShirt, async (c) => {
    const details = c.req.valid("json");
    const [shirt] = await db
      .insert(shirts)
      .values({
        ...details,
        slug: makeSlug(details.name),
        // At the end of the shop
        sortOrder: sql`(select coalesce(max(sort_order), 0) + 1 from shirts)`,
      })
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
  // Changes only the order of the shirts in the shop.
  .put("/", checkShirtOrder, async (c) => {
    const ids = c.req.valid("json");
    await db.transaction(async (tx) => {
      for (const [index, id] of ids.entries()) {
        await tx
          .update(shirts)
          .set({ sortOrder: index + 1 })
          .where(eq(shirts.id, id));
      }
    });
    return c.json({ ok: true }, 200);
  })
  // The slug never changes, so shared links to the shirt keep working.
  .put("/:slug", checkShirt, async (c) => {
    const isThisShirt = eq(shirts.slug, c.req.param("slug"));
    const [before] = await db.select().from(shirts).where(isThisShirt);
    const [shirt] = await db
      .update(shirts)
      .set(c.req.valid("json"))
      .where(isThisShirt)
      .returning();

    if (!shirt) return c.json({ error: "Shirt not found." }, 404);
    const kept = listPhotos(shirt);
    for (const photoId of before ? listPhotos(before) : []) {
      if (!kept.includes(photoId)) await deletePictureIfUnused(photoId);
    }
    return c.json(shirt, 200);
  })
  // Orders keep their own copy of the shirt's details, so they don't change.
  .delete("/:slug", async (c) => {
    const [shirt] = await db
      .delete(shirts)
      .where(eq(shirts.slug, c.req.param("slug")))
      .returning();

    if (!shirt) return c.json({ error: "Shirt not found." }, 404);
    for (const photoId of listPhotos(shirt)) {
      await deletePictureIfUnused(photoId);
    }
    return c.json({ ok: true }, 200);
  });
