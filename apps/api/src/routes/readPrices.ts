import { db } from "../db/client.ts";
import { prices } from "../db/schema.ts";

// Fails if the prices are missing, so nothing is ever sold at a guessed price.
export async function readPrices() {
  const [saved] = await db.select().from(prices);
  if (!saved) throw new Error("The prices table is empty");
  const { designPriceEtb, secondSideEtb } = saved;
  return { designPriceEtb, secondSideEtb };
}
