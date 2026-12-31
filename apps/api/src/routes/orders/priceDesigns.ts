import { readPrices } from "../readPrices.ts";
import type { SentDesign } from "./checkDesign.ts";

export type PricedDesign = SentDesign & { unitPriceEtb: number };

// Adds the price of one shirt to each design, from the owner's prices now.
// The website shows the same, in lib/prices.ts.
export async function priceDesigns(
  designs: SentDesign[],
): Promise<PricedDesign[]> {
  if (designs.length === 0) return [];
  const { designPriceEtb, secondSideEtb } = await readPrices();

  return designs.map((design) => {
    const sides = new Set(design.prints.map((print) => print.side));
    const extraEtb = sides.size > 1 ? secondSideEtb : 0;
    return { ...design, unitPriceEtb: designPriceEtb + extraEtb };
  });
}
