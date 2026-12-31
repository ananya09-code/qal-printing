import type { Placement } from "../../lib/placement";

const allowedTypes = ["image/png", "image/jpeg"];
const maxBytes = 25 * 1024 * 1024;
// Enough for the screen. The original file is what gets printed.
const maxViewPx = 1400;

export type Picture = {
  // The customer's own file, never changed
  file: File;
  widthPx: number;
  heightPx: number;
  // A smaller copy to draw on the shirt
  view: HTMLCanvasElement;
};

export type Print = { picture: Picture; placement: Placement };

export async function readPicture(file: File): Promise<Picture> {
  if (!allowedTypes.includes(file.type)) {
    throw new Error("Use a PNG or JPG picture.");
  }
  if (file.size > maxBytes) {
    throw new Error("This picture is over 25 MB. Use a smaller file.");
  }
  const image = await createImageBitmap(file).catch(() => {
    throw new Error("This picture can't be opened. Try another one.");
  });
  const { width, height } = image;

  const scale = Math.min(1, maxViewPx / Math.max(width, height));
  const view = document.createElement("canvas");
  view.width = Math.max(1, Math.round(width * scale));
  view.height = Math.max(1, Math.round(height * scale));
  view.getContext("2d")?.drawImage(image, 0, 0, view.width, view.height);
  image.close();

  return { file, widthPx: width, heightPx: height, view };
}
