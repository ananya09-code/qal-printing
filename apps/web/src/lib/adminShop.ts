import { queryOptions } from "@tanstack/react-query";
import type { InferRequestType } from "hono/client";
import { api } from "./api";

const shopApi = api.api.admin.shop;

export type ShopSettings = InferRequestType<typeof shopApi.$put>["json"];
export type DeliveryPrices = InferRequestType<
  (typeof shopApi)["delivery-prices"]["$put"]
>["json"];

// The same as shopQuery, but never from a cache
export const adminShopQuery = queryOptions({
  queryKey: ["admin", "shop"],
  queryFn: async () => {
    const res = await shopApi.$get();
    if (!res.ok) throw new Error("Could not load the settings");
    return res.json();
  },
});

export async function saveShopSettings(settings: ShopSettings) {
  const res = await shopApi.$put({ json: settings });
  if (!res.ok) throw new Error((await res.json()).error);
}

export async function saveDeliveryPrices(prices: DeliveryPrices) {
  const res = await shopApi["delivery-prices"].$put({ json: prices });
  if (!res.ok) throw new Error((await res.json()).error);
}
