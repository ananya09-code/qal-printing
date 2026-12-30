import { studioLink } from "../../../lib/prints";
import type { ShopPrint } from "./shopPrints";

// Gold behind a black shirt and dark behind a white one, so both stand out.
const cardColors = {
  black: "bg-gold text-ink",
  white: "bg-charcoal text-paper",
};

const nameSizes = {
  small:
    "bottom-2.5 left-3.5 text-[clamp(12.5px,3.45cqw,16px)] lg:bottom-4 lg:left-5 lg:text-[min(1.55cqw,19px)] lg:font-stretch-expanded",
  large:
    "bottom-4 left-5 text-[26px] lg:bottom-6 lg:left-7 lg:text-[min(3cqw,38px)] lg:font-stretch-expanded",
};

export function PrintCard({ print, shirtColor, isLarge }: ShopPrint) {
  return (
    <a
      href={studioLink(print)}
      className={`group relative flex aspect-[1/1.06] items-start justify-center overflow-hidden rounded-md pt-[3%] ${cardColors[shirtColor]} ${isLarge ? "col-span-2 row-span-2" : ""}`}
    >
      <img
        src={print.image}
        alt=""
        loading="lazy"
        className="aspect-5/6 w-[72%] transition-transform duration-350 ease-[cubic-bezier(0.2,0.9,0.3,1)] group-hover:scale-107 group-hover:-rotate-4"
      />
      <b
        className={`absolute font-black tracking-[-0.01em] uppercase ${isLarge ? nameSizes.large : nameSizes.small}`}
      >
        {print.name}
      </b>
    </a>
  );
}
