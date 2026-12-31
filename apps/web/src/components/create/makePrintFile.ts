import type { FileToSend } from "../../lib/orders";
import type { CutOut } from "./removeBackground";
import { maxPictureBytes, type Picture } from "./readPicture";

// Phones can't draw on a larger canvas than this.
const maxPixels = 16_000_000;

// Cuts the customer's own file along the edges they saw on the screen, at the
// best quality this browser can make.
export async function makePrintFile(
  picture: Picture,
  { view }: CutOut,
): Promise<FileToSend> {
  const image = await createImageBitmap(picture.file);
  const canvas = document.createElement("canvas");
  let scale = Math.min(1, Math.sqrt(maxPixels / (image.width * image.height)));

  // Few pictures are still too large to send. Those get a bit smaller.
  for (let tries = 0; tries < 6; tries++) {
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext("2d");
    if (!context) break;
    context.imageSmoothingQuality = "high";
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    context.globalCompositeOperation = "destination-in";
    context.drawImage(view, 0, 0, canvas.width, canvas.height);

    const file = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/png"),
    );
    if (!file) break;
    if (file.size <= maxPictureBytes) {
      image.close();
      return { file, widthPx: canvas.width, heightPx: canvas.height };
    }
    scale *= 0.8;
  }
  image.close();
  throw new Error("This picture is too large to cut out. Use a smaller one.");
}
