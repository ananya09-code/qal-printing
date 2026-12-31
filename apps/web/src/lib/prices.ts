import { queryOptions } from "@tanstack/react-query";
import type { InferResponseType } from "hono/client";
import { api } from "./api";

export type Prices = InferResponseType<typeof api.api.prices.$get, 200>;

// What a shirt with the customer's own pictures costs. The owner sets it on
// /admin/prices. Never write a price in the code: leave it out until it loads.
export const pricesQuery = queryOptions({
  queryKey: ["prices"],
  queryFn: async () => {
    const res = await api.api.prices.$get();
    if (!res.ok) throw new Error("Could not load the prices");
    return res.json();
  },
});

// The price of one shirt with these pictures on it. The API works it out again,
// in routes/orders/priceDesigns.ts, and refuses another total.
export function findDesignPrice(
  { designPriceEtb, secondSideEtb }: Prices,
  { front, back }: Record<"front" | "back", unknown[]>,
) {
  const hasBothSides = front.length > 0 && back.length > 0;
  return designPriceEtb + (hasBothSides ? secondSideEtb : 0);
}
