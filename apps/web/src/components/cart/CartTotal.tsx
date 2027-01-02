import { formatPrice, useFormatPrice } from "../../lib/formatPrice";
import { type Translate, useT } from "../../lib/language";
import { findDeliveryPrice, type Shop, useShop } from "../../lib/shop";

type CartTotalProps = {
  shirtsEtb: number;
  // Empty until the customer has an account
  subCity?: string;
};

// Everyone sees what it costs, also before they sign up.
export function CartTotal({ shirtsEtb, subCity }: CartTotalProps) {
  const formatPrice = useFormatPrice();
  const shop = useShop();
  const t = useT();
  const deliveryEtb = subCity ? findDeliveryPrice(shop, subCity) : null;

  return (
    <div className="space-y-2 border-t border-line pt-4">
      <p className="flex justify-between gap-4">
        <span>{t("Shirts")}</span>
        <span>{formatPrice(shirtsEtb)}</span>
      </p>
      <p className="flex justify-between gap-4">
        <span>
          {subCity
            ? t("Delivery in {place}", { place: t(subCity) })
            : t("Delivery")}
        </span>
        <span className="text-right">
          {deliveryEtb === 0 && t("Free")}
          {deliveryEtb !== null && deliveryEtb > 0 && formatPrice(deliveryEtb)}
          {deliveryEtb === null &&
            (subCity || !shop || shop.deliveryPrices.length === 0
              ? t("We tell you when we call")
              : formatRange(shop, t))}
        </span>
      </p>
      <p className="flex justify-between gap-4 border-t border-line pt-3 text-xl font-extrabold">
        <span>
          {deliveryEtb === null ? t("Total, without delivery") : t("Total")}
        </span>
        <span>{formatPrice(shirtsEtb + (deliveryEtb ?? 0))}</span>
      </p>
    </div>
  );
}

// "100 to 200 ETB", or one price when every place costs the same
function formatRange({ deliveryPrices }: Shop, t: Translate) {
  const prices = deliveryPrices.map((price) => price.priceEtb);
  const lowest = Math.min(...prices);
  const highest = Math.max(...prices);
  return lowest === highest
    ? formatPrice(lowest, t)
    : `${lowest.toLocaleString("en-US")} – ${formatPrice(highest, t)}`;
}
