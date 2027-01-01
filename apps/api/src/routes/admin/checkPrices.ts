import { validator } from "hono/validator";
import { isPriceValid } from "./checkShirt.ts";

const wholeBirr = "Enter a price in whole birr.";

export const checkPrices = validator("json", (body, c) => {
  const designPriceEtb = Number(body?.designPriceEtb);
  // An empty box is not the same as 0.
  const secondSideEtb = Number(body?.secondSideEtb ?? NaN);

  if (!isPriceValid(designPriceEtb)) return c.json({ error: wholeBirr }, 400);
  if (secondSideEtb !== 0 && !isPriceValid(secondSideEtb)) {
    const error = "Enter the extra in whole birr, or 0 for no extra.";
    return c.json({ error }, 400);
  }
  return { designPriceEtb, secondSideEtb };
});

export const checkShopPrice = validator("json", (body, c) => {
  const priceEtb = Number(body?.priceEtb);
  if (!isPriceValid(priceEtb)) return c.json({ error: wholeBirr }, 400);
  return { priceEtb };
});

// The prices that shirts had before, to take back a change
export const checkOldPrices = validator("json", (body, c) => {
  const sent: any[] = Array.isArray(body) ? body : [];
  const prices = sent.map((row) => ({
    id: String(row?.id),
    priceEtb: Number(row?.priceEtb),
  }));
  const isValid = prices.every(
    ({ id, priceEtb }) => /^[0-9a-f-]{36}$/.test(id) && isPriceValid(priceEtb),
  );
  if (!isValid) return c.json({ error: wholeBirr }, 400);
  return prices;
});
