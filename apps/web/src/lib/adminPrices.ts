import { queryOptions } from "@tanstack/react-query";
import { api } from "./api";
import type { Prices } from "./prices";

const pricesApi = api.api.admin.prices;

export const adminPricesQuery = queryOptions({
  queryKey: ["admin", "prices"],
  queryFn: async () => {
    const res = await pricesApi.$get();
    if (!res.ok) throw new Error("Could not load the prices");
    return res.json();
  },
});

export async function savePrices(prices: Prices) {
  const res = await pricesApi.$put({ json: prices });
  if (!res.ok) throw new Error((await res.json()).error);
}

export type OldShirtPrices = { id: string; priceEtb: number }[];

// Gives every shirt in the shop the same price. Answers the old prices.
export async function saveShopPrice(priceEtb: number) {
  const res = await pricesApi.shirts.$put({ json: { priceEtb } });
  if (!res.ok) throw new Error((await res.json()).error);
  return res.json();
}

export async function undoShopPrice(prices: OldShirtPrices) {
  const res = await pricesApi.shirts.undo.$put({ json: prices });
  if (!res.ok) throw new Error((await res.json()).error);
}
