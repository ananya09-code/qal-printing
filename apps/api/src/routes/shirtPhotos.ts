import { eq } from "drizzle-orm";
import { Hono } from "hono";
import { db } from "../db/client.ts";
import { pictures, shirts } from "../db/schema.ts";
import { readFile } from "../storage.ts";

// The bucket is private, so photos go through here. The join means only shirt
// photos can be opened, never a picture that a customer uploads.
export const shirtPhotoRoutes = new Hono().get(
  "/:id{[0-9a-f-]{36}}",
  async (c) => {
    const [photo] = await db
      .select({ fileKey: pictures.fileKey, fileType: pictures.fileType })
      .from(pictures)
      .innerJoin(shirts, eq(shirts.photoId, pictures.id))
      .where(eq(pictures.id, c.req.param("id")))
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
