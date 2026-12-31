import { api } from "./api";

const maxSidePx = 1200;

// Makes the picture smaller, so the shop loads fast on mobile data.
async function shrinkPicture(original: File) {
  const picture = await createImageBitmap(original).catch(() => {
    throw new Error("This picture can't be opened. Use a PNG, JPG or WebP.");
  });
  const scale = Math.min(1, maxSidePx / Math.max(picture.width, picture.height));

  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(picture.width * scale));
  canvas.height = Math.max(1, Math.round(picture.height * scale));
  canvas
    .getContext("2d")
    ?.drawImage(picture, 0, 0, canvas.width, canvas.height);

  // Safari can't make WebP and gives a PNG instead. Both keep transparency.
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/webp", 0.85),
  );
  if (!blob) throw new Error("This picture can't be used. Try another one.");

  return {
    file: new File([blob], "photo", { type: blob.type }),
    widthPx: String(canvas.width),
    heightPx: String(canvas.height),
  };
}

// Returns the new picture's id.
export async function uploadPicture(original: File) {
  const form = await shrinkPicture(original);
  const res = await api.api.admin.pictures.$post({ form });
  if (!res.ok) throw new Error((await res.json()).error);
  return (await res.json()).id;
}
