import { Link } from "@tanstack/react-router";
import { shirtImage } from "../../../lib/shirtImage";
import type { Shirt } from "../../../lib/shirts";

const nameSizes = {
  small:
    "bottom-2.5 left-3.5 text-[clamp(12.5px,3.45cqw,16px)] lg:bottom-4 lg:left-5 lg:text-[min(1.55cqw,19px)] lg:font-stretch-expanded",
  large:
    "bottom-4 left-5 text-[26px] lg:bottom-6 lg:left-7 lg:text-[min(3cqw,38px)] lg:font-stretch-expanded",
};

type PrintCardProps = { shirt: Shirt; isLarge: boolean };

export function PrintCard({ shirt, isLarge }: PrintCardProps) {
  const { image, background } = shirtImage(shirt);

  return (
    <Link
      to="/shirts/$slug"
      params={{ slug: shirt.slug }}
      className={`group relative flex aspect-[1/1.06] items-start justify-center overflow-hidden rounded-md pt-[3%] ${background} ${isLarge ? "col-span-2 row-span-2" : ""}`}
    >
      <img
        src={image}
        alt=""
        loading="lazy"
        className="aspect-5/6 w-[72%] object-contain transition-transform duration-350 ease-[cubic-bezier(0.2,0.9,0.3,1)] group-hover:scale-107 group-hover:-rotate-4"
      />
      {!shirt.isInStock && (
        <span className="absolute top-2.5 right-2.5 rounded bg-ink px-2 py-1 text-xs font-bold text-paper lg:text-sm">
          Out of stock
        </span>
      )}
      <b
        className={`absolute font-black tracking-[-0.01em] uppercase ${isLarge ? nameSizes.large : nameSizes.small}`}
      >
        {shirt.name}
      </b>
    </Link>
  );
}
