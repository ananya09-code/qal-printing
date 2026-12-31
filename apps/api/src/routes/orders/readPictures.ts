import { inspectPicture } from "../../storage.ts";
import type { SentPicture } from "./checkOrder.ts";
import { maxPictureBytes } from "./checkUpload.ts";

// Turns the pictures the browser put in storage into rows for the database.
// The type and size come from the files, because a browser can say anything.
// Answers null if one of them never arrived or is not a picture.
export async function readPictures(sent: SentPicture[]) {
  const files = await Promise.all(
    sent.map(async (picture) => {
      const file = await inspectPicture(picture.fileKey);
      return file && { ...picture, ...file };
    }),
  );
  const good = files
    .filter((file) => file !== null)
    .filter((file) => file.sizeBytes <= maxPictureBytes);
  return good.length === sent.length ? good : null;
}
