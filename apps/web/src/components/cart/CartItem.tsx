import { Link } from "@tanstack/react-router";
import {
  type CartLine,
  changeQuantity,
  removeFromCart,
} from "../../lib/cart";
import { formatPrice } from "../../lib/formatPrice";
import { shirtImage } from "../../lib/shirtImage";
import type { Shirt } from "../../lib/shirts";
import { QuantityField } from "../order/QuantityField";

type CartItemProps = {
  line: CartLine;
  // Missing when the owner has hidden or deleted it
  shirt: Shirt | undefined;
  problem: string | null;
};

export function CartItem({ line, shirt, problem }: CartItemProps) {
  const photo = shirt && shirtImage(shirt);

  return (
    <li className="grid grid-cols-[96px_minmax(0,1fr)] gap-4 border-t border-line py-5 md:grid-cols-[150px_minmax(0,1fr)] md:gap-6">
      <div
        className={`self-start rounded-md p-2 ${photo?.background ?? "bg-charcoal"}`}
      >
        {photo ? (
          <img
            src={photo.image}
            alt=""
            className="aspect-5/6 w-full object-contain"
          />
        ) : (
          <div className="aspect-5/6" />
        )}
      </div>

      <div className="space-y-3">
        {shirt && (
          <div className="flex flex-wrap justify-between gap-x-4 text-lg font-bold wrap-anywhere">
            <Link
              to="/shirts/$slug"
              params={{ slug: shirt.slug }}
              className="hover:text-gold"
            >
              {shirt.name}
            </Link>
            <span>{formatPrice(line.quantity * shirt.priceEtb)}</span>
          </div>
        )}
        <p className="text-muted first-letter:uppercase">
          {line.color}, size {line.size}
        </p>
        {problem ? (
          <p className="font-semibold text-error">{problem}</p>
        ) : (
          <QuantityField
            quantity={line.quantity}
            onChange={(quantity) => changeQuantity(line, quantity)}
          />
        )}
        <button
          type="button"
          aria-label={`Remove ${shirt?.name ?? "this shirt"}`}
          onClick={() => removeFromCart(line)}
          className="min-h-11 font-semibold underline hover:text-gold"
        >
          Remove
        </button>
      </div>
    </li>
  );
}
