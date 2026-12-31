import { useQuery } from "@tanstack/react-query";
import { formatPrice } from "../../lib/formatPrice";
import { findDesignPrice, pricesQuery } from "../../lib/prices";
import type { DesignState } from "./designHistory";

type DesignPriceProps = { prints: DesignState["prints"]; quantity: number };

// The total of the design, with the owner's prices now
export function DesignPrice({ prints, quantity }: DesignPriceProps) {
  const { data: prices, isError } = useQuery(pricesQuery);

  return (
    <div className="space-y-1.5 border-t border-line pt-4">
      <p className="flex justify-between text-xl font-extrabold">
        <span>Total</span>
        {prices && (
          <span>{formatPrice(quantity * findDesignPrice(prices, prints))}</span>
        )}
      </p>
      {prices && prices.secondSideEtb > 0 && (
        <p className="text-sm text-muted">
          Printing on both sides adds {formatPrice(prices.secondSideEtb)} to
          each shirt.
        </p>
      )}
      {!prices && isError && (
        <p role="alert" className="text-[15px] font-semibold text-error">
          We could not load the price. You will see it in your cart before you
          order.
        </p>
      )}
    </div>
  );
}
