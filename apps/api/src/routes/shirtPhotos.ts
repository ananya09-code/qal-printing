import { and, eq, exists, or, sql } from "drizzle-orm";
import { Hono } from "hono";
import { db } from "../db/client.ts";
import { pictures, shirts, shopSettings } from "../db/schema.ts";
import { readFile } from "../storage.ts";

// Shirt photos, and the owner's photos for How it works
const isShopPhoto = or(
  exists(
    db
      .select({ id: shirts.id })
      .from(shirts)
      .where(
        or(
          eq(shirts.photoId, pictures.id),
          eq(shirts.backPhotoId, pictures.id),
          eq(shirts.closePhotoId, pictures.id),
          eq(shirts.wornPhotoId, pictures.id),
        ),
      ),
  ),
  exists(
    db
      .select({ id: shopSettings.id })
      .from(shopSettings)
      .where(
        sql`exists (
          select from jsonb_each_text(${shopSettings.stepPhotos}) as step
          where step.value = ${pictures.id}::text
        )`,
      ),
  ),
);

// The bucket is private, so photos go through here. Only photos of the shop can
// be opened, never a picture that a customer uploads.
export const shirtPhotoRoutes = new Hono().get(
  "/:id{[0-9a-f-]{36}}",
  async (c) => {
    const [photo] = await db
      .select({ fileKey: pictures.fileKey, fileType: pictures.fileType })
      .from(pictures)
      .where(and(eq(pictures.id, c.req.param("id")), isShopPhoto))
      .limit(1);

    if (!photo) return c.json({ error: "Photo not found" }, 404);

    // A new photo gets a new id, so this one can be kept for a year.
    return c.body(await readFile(photo.fileKey), 200, {
      "Content-Type": photo.fileType,
      "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    });
  },
);
