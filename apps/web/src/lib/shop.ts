import { queryOptions, useQuery } from "@tanstack/react-query";
import type { InferResponseType } from "hono/client";
import { api } from "./api";
import { useLanguage } from "./language";

export type Shop = InferResponseType<typeof api.api.shop.$get, 200>;

// The phone number, the opening hours, the delivery prices and everything else
// the owner fills in on /admin/settings. Anything that is null is left out of
// the site.
export const shopQuery = queryOptions({
  queryKey: ["shop"],
  queryFn: async () => {
    const res = await api.api.shop.$get();
    if (!res.ok) throw new Error("Could not load the shop's details");
    return res.json();
  },
});

// Missing while it loads
export const useShop = () => useQuery(shopQuery).data;

// What the owner typed about the shop, in Amharic if they typed that too
export function useShopTexts() {
  const isAmharic = useLanguage() === "am";
  const shop = useShop();
  const pick = (text?: string | null, inAmharic?: string | null) =>
    (isAmharic && inAmharic) || text;
  return {
    openingHours: pick(shop?.openingHours, shop?.openingHoursAm),
    modelNote: pick(shop?.modelNote, shop?.modelNoteAm),
    exchangeRule: pick(shop?.exchangeRule, shop?.exchangeRuleAm),
    badPrintRule: pick(shop?.badPrintRule, shop?.badPrintRuleAm),
    refundRule: pick(shop?.refundRule, shop?.refundRuleAm),
  };
}

// Whole birr, 0 for free, or null when there is no price for this place yet
export const findDeliveryPrice = (shop: Shop | undefined, subCity: string) =>
  shop?.deliveryPrices.find((price) => price.subCity === subCity)?.priceEtb ??
  null;

export const phoneLink = (phone: string) =>
  `tel:${phone.replace(/[^+\d]/g, "")}`;
