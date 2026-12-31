import { eq } from "drizzle-orm";
import { db } from "../../db/client.ts";
import { pictures } from "../../db/schema.ts";
import { deleteFile } from "../../storage.ts";

// PostgreSQL's code for "another table still points to this row"
const STILL_IN_USE = "23503";

// Deletes a picture and its file, unless a shirt or an order still uses it.
export async function deletePictureIfUnused(pictureId: string) {
  try {
    const [picture] = await db
      .delete(pictures)
      .where(eq(pictures.id, pictureId))
      .returning();
    if (picture) await deleteFile(picture.fileKey);
  } catch (error) {
    if (isStillInUse(error)) return;
    // The shirt itself is already saved, so a leftover file is only logged.
    console.error("Could not clean up a picture", error);
  }
}

function isStillInUse(error: unknown) {
  const cause = error instanceof Error ? error.cause : undefined;
  return (cause as { code?: string } | undefined)?.code === STILL_IN_USE;
}
