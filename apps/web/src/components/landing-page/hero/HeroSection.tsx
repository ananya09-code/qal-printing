import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useFormatPrice } from "../../../lib/formatPrice";
import { type Shirt, shopShirtsQuery } from "../../../lib/shirts";
import { buttonStyles } from "../../buttonStyles";
import { ShirtRing } from "./ShirtRing";
import { useT } from "../../../lib/language";
import { useShirtName } from "../../../lib/shirtText";

const buttonSize = "min-h-14.5 max-w-65 flex-1 px-3 text-[17px]";

type HeroSectionProps = { isMoving: boolean; onToggleMoving: () => void };

export function HeroSection({ isMoving, onToggleMoving }: HeroSectionProps) {
  const t = useT();
  const shirtName = useShirtName();
  const [pickedShirt, setPickedShirt] = useState<Shirt | null>(null);

  return (
    <section className="relative isolate">
      <h1 className="page-width pt-3 pb-1.5 text-center text-[11.4cqw] leading-[0.98] font-black font-stretch-expanded tracking-[-0.045em] text-balance uppercase md:pt-3.5 md:pb-1 md:text-[min(5.95cqw,76px)] md:whitespace-nowrap">
        <span className="text-backdrop inline-block">
          {t("Wear what you mean.")}
        </span>
      </h1>
      <p className="page-width pb-3 text-center text-[17px] font-semibold text-balance md:text-xl">
        <span className="text-backdrop inline-block">
          {t("Custom oversized shirts, printed and delivered in Addis Ababa.")}
          <LowestPrice />
        </span>
      </p>

      <ShirtRing
        isMoving={isMoving}
        onToggleMoving={onToggleMoving}
        onPickShirt={setPickedShirt}
      />

      <div className="page-width flex justify-center gap-3 pt-2 pb-16 md:gap-4 md:pb-27.5">
        <Link to="/create" className={`${buttonStyles.gold} ${buttonSize}`}>
          {t("Design yours")}
        </Link>
        {pickedShirt ? (
          <Link
            to="/shirts/$slug"
            params={{ slug: pickedShirt.slug }}
            className={`${buttonStyles.outline} ${buttonSize}`}
          >
            {t("See {name}", { name: shirtName(pickedShirt) })}
          </Link>
        ) : (
          <Link
            to="/shirts"
            className={`${buttonStyles.outline} ${buttonSize}`}
          >
            {t("Shop the prints")}
          </Link>
        )}
      </div>
    </section>
  );
}

// Shirts can have different prices. Shows nothing until they load.
function LowestPrice() {
  const formatPrice = useFormatPrice();
  const t = useT();
  const { data: shirts = [] } = useQuery(shopShirtsQuery);
  const prices = shirts.map((shirt) => shirt.priceEtb);
  if (prices.length === 0) return null;

  const lowest = Math.min(...prices);
  const isSame = lowest === Math.max(...prices);
  return (
    <b className="whitespace-nowrap">
      {" "}
      {t(isSame ? "{price}." : "From {price}.", { price: formatPrice(lowest) })}
    </b>
  );
}
