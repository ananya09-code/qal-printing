import { Link } from "@tanstack/react-router";
import type { AdminShirt } from "../../../../lib/adminShirts";
import { formatPrice } from "../../../../lib/formatPrice";
import { shirtImage } from "../../../../lib/shirtImage";
import { DeleteShirtButton } from "../DeleteShirtButton";
import { ShirtSwitches } from "./ShirtSwitches";

const tagStyle =
  "inline-flex min-h-7 items-center rounded bg-charcoal px-2.5 text-sm font-bold whitespace-nowrap";

export function ShirtRow({ shirt }: { shirt: AdminShirt }) {
  const { image, background } = shirtImage(shirt);

  return (
    <li className="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-line py-3.5">
      <Link
        to="/admin/shirts/$slug/edit"
        params={{ slug: shirt.slug }}
        className="group flex min-w-60 flex-1 items-center gap-3.5"
      >
        <img
          src={image}
          alt=""
          className={`aspect-5/6 w-14 shrink-0 object-contain p-1 ${background}`}
        />
        <span className="min-w-0">
          <b className="block wrap-anywhere group-hover:underline">
            {shirt.name}
          </b>
          <span className="block text-sm text-muted">
            {formatPrice(shirt.priceEtb)}, {shirt.colors.join(" and ")},{" "}
            {shirt.sizes.join(" ")}
          </span>
        </span>
      </Link>

      {!shirt.isInStock && <span className={tagStyle}>Out of stock</span>}
      {!shirt.isVisible && <span className={tagStyle}>Hidden</span>}
      <div className="flex flex-wrap items-center gap-3">
        <ShirtSwitches shirt={shirt} />
        <DeleteShirtButton shirt={shirt} />
      </div>
    </li>
  );
}
