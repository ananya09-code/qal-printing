import { validator } from "hono/validator";

export const allColors = ["black", "white"];
export const allSizes = ["S", "M", "L", "XL", "XXL"];
const maxPrice = 1_000_000;

// Keeps only the options we know, always in the same order.
const pick = (options: string[], chosen: unknown) =>
  Array.isArray(chosen) ? options.filter((o) => chosen.includes(o)) : [];

export const checkShirt = validator("json", (body, c) => {
  const shirt = {
    name: String(body.name ?? "").trim(),
    description: String(body.description ?? "").trim(),
    priceEtb: Number(body.priceEtb),
    colors: pick(allColors, body.colors),
    sizes: pick(allSizes, body.sizes),
    photoId: typeof body.photoId === "string" ? body.photoId : null,
    isVisible: body.isVisible === true,
    isInStock: body.isInStock === true,
  };

  const isPriceValid =
    Number.isInteger(shirt.priceEtb) &&
    shirt.priceEtb > 0 &&
    shirt.priceEtb <= maxPrice;

  // The name becomes the web address, so it needs a letter or a number.
  if (!/[\p{L}\p{N}]/u.test(shirt.name)) {
    return c.json({ error: "Give the shirt a name." }, 400);
  }
  if (!isPriceValid) {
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
