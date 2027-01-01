import { useQuery } from "@tanstack/react-query";
import { formatPrice } from "../../lib/formatPrice";
import { findDesignPrice, pricesQuery } from "../../lib/prices";
import type { DesignState } from "./designHistory";

type DesignPriceProps = { prints: DesignState["prints"]; quantity: number };

// The total of the design, with the owner's prices now
export function DesignPrice({ prints, quantity }: DesignPriceProps) {
  const { data: prices, isError } = useQuery(pricesQuery);

  if (!prices) {
    return isError ? (
      <p role="alert" className="max-w-40 text-sm font-semibold text-error">
        We could not load the price. You see it in your cart.
      </p>
    ) : null;
  }
  return (
    <p className="text-xl leading-tight font-extrabold">
      {formatPrice(quantity * findDesignPrice(prices, prints))}
      {prices.secondSideEtb > 0 && (
        <span className="block text-sm font-normal text-muted">
          Front and back: +{formatPrice(prices.secondSideEtb)}
        </span>
      )}
    </p>
  );
}
