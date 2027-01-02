import { validator } from "hono/validator";

export const allColors = ["black", "white"];
export const allSizes = ["S", "M", "L", "XL", "XXL"];
const uuid = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const maxPrice = 1_000_000;

export const isPriceValid = (etb: number) =>
  Number.isInteger(etb) && etb > 0 && etb <= maxPrice;

// Keeps only the options we know, always in the same order.
const pick = (options: string[], chosen: unknown) =>
  Array.isArray(chosen) ? options.filter((o) => chosen.includes(o)) : [];

const readPhotoId = (value: unknown) =>
  typeof value === "string" && uuid.test(value) ? value : null;

export const checkShirt = validator("json", (body, c) => {
  const shirt = {
    name: String(body.name ?? "").trim(),
    description: String(body.description ?? "").trim(),
    nameAm: String(body.nameAm ?? "").trim(),
    descriptionAm: String(body.descriptionAm ?? "").trim(),
    priceEtb: Number(body.priceEtb),
    colors: pick(allColors, body.colors),
    sizes: pick(allSizes, body.sizes),
    soldOutSizes: pick(allSizes, body.soldOutSizes),
    category: String(body.category ?? "")
      .trim()
      .slice(0, 30),
    categoryAm: String(body.categoryAm ?? "")
      .trim()
      .slice(0, 30),
    photoId: readPhotoId(body.photoId),
    backPhotoId: readPhotoId(body.backPhotoId),
    closePhotoId: readPhotoId(body.closePhotoId),
    wornPhotoId: readPhotoId(body.wornPhotoId),
    isVisible: body.isVisible === true,
    isInStock: body.isInStock === true,
  };

  // The name becomes the web address, so it needs a letter or a number.
  if (!/[\p{L}\p{N}]/u.test(shirt.name)) {
    return c.json({ error: "Give the shirt a name." }, 400);
  }
  if (!isPriceValid(shirt.priceEtb)) {
    return c.json({ error: "Enter a price in whole birr." }, 400);
  }
  if (shirt.colors.length === 0) {
    return c.json({ error: "Pick at least one color." }, 400);
  }
  if (shirt.sizes.length === 0) {
    return c.json({ error: "Pick at least one size." }, 400);
  }
  return shirt;
});

// Every shirt, in the order the shop shows them
export const checkShirtOrder = validator("json", (body, c) => {
  const ids: unknown[] = Array.isArray(body) ? body : [];
  const isValid = ids.every((id) => typeof id === "string" && uuid.test(id));
  if (!isValid || ids.length === 0) {
    return c.json({ error: "Send a list of shirts." }, 400);
  }
  return ids as string[];
});
