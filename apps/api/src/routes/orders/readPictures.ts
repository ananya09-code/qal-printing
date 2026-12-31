import { inspectPicture } from "../../storage.ts";
import type { SentDesign, SentPicture } from "./checkDesign.ts";
import { maxPictureBytes } from "./checkUpload.ts";

// Every file that belongs to a design
export const listPictures = ({ preview, prints }: SentDesign) => [
  preview,
  ...prints.flatMap(({ picture, original }) =>
    original ? [picture, original] : [picture],
  ),
];

// Turns the pictures the browser put in storage into rows for the database.
// The type and size come from the files, because a browser can say anything.
// Answers null if one of them never arrived or is not a picture.
export async function readPictures(sent: SentPicture[]) {
  // A copied picture is sent once and used twice.
  const unique = [
    ...new Map(sent.map((picture) => [picture.fileKey, picture])).values(),
  ];
  const files = await Promise.all(
    unique.map(async (picture) => {
      const file = await inspectPicture(picture.fileKey);
      return file && { ...picture, ...file };
    }),
  );
  const good = files
    .filter((file) => file !== null)
    .filter((file) => file.sizeBytes <= maxPictureBytes);
  return good.length === unique.length ? good : null;
}

export type PictureFiles = NonNullable<
  Awaited<ReturnType<typeof readPictures>>
>;
