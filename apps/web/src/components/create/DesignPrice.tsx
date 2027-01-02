import { useQuery } from "@tanstack/react-query";
import { useFormatPrice } from "../../lib/formatPrice";
import { findDesignPrice, pricesQuery } from "../../lib/prices";
import type { DesignState } from "./designHistory";
import { useT } from "../../lib/language";

type DesignPriceProps = { prints: DesignState["prints"]; quantity: number };

// The total of the design, with the owner's prices now
export function DesignPrice({ prints, quantity }: DesignPriceProps) {
  const formatPrice = useFormatPrice();
  const t = useT();
  const { data: prices, isError } = useQuery(pricesQuery);

  if (!prices) {
    return isError ? (
      <p role="alert" className="max-w-40 text-sm font-semibold text-error">
        {t("We could not load the price. You see it in your cart.")}
      </p>
    ) : null;
  }
  return (
    <p className="text-xl leading-tight font-extrabold">
      {formatPrice(quantity * findDesignPrice(prices, prints))}
      {prices.secondSideEtb > 0 && (
        <span className="block text-sm font-normal text-muted">
          {t("Front and back: +{price}", {
            price: formatPrice(prices.secondSideEtb),
          })}
        </span>
      )}
    </p>
  );
}
