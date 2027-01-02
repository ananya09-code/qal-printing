import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { useFormatPrice } from "../../lib/formatPrice";
import { useT } from "../../lib/language";
import type { Shirt } from "../../lib/shirts";
import { AddToCart } from "./AddToCart";
import { ShirtPhotos } from "./ShirtPhotos";
import { useShirtDescription, useShirtName } from "../../lib/shirtText";

export function ShirtPage({ shirt }: { shirt: Shirt }) {
  const formatPrice = useFormatPrice();
  const t = useT();
  const shirtName = useShirtName();
  const shirtDescription = useShirtDescription();

  return (
    <main className="lg:grid lg:grid-cols-[minmax(0,1fr)_420px]">
      <ShirtPhotos shirt={shirt} />

      <div className="space-y-6 px-5 pt-3 pb-7 md:px-10 lg:px-7">
        <Link
          to="/shirts"
          className="inline-flex min-h-11 items-center gap-2 font-semibold hover:text-gold"
        >
          <ArrowLeft size={20} aria-hidden="true" />
          {t("All shirts")}
        </Link>
        <div className="space-y-3 wrap-anywhere">
          <h1 className="text-[32px] leading-[1.02] font-black font-stretch-expanded tracking-[-0.03em] uppercase">
            {shirtName(shirt)}
          </h1>
          <p className="text-xl font-extrabold">
            {formatPrice(shirt.priceEtb)}
          </p>
          <p className="whitespace-pre-line text-muted">
            {shirtDescription(shirt)}
          </p>
        </div>
        <AddToCart shirt={shirt} />
      </div>
    </main>
  );
}
