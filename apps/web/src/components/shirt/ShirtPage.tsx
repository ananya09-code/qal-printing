import { Link } from "@tanstack/react-router";
import { formatPrice } from "../../lib/formatPrice";
import { shirtImage } from "../../lib/shirtImage";
import type { Shirt } from "../../lib/shirts";
import { AddToCart } from "./AddToCart";

export function ShirtPage({ shirt }: { shirt: Shirt }) {
  const { image, background } = shirtImage(shirt);

  return (
    <main className="lg:grid lg:grid-cols-[minmax(0,1fr)_420px]">
      <div
        className={`flex h-[62svh] min-h-90 items-center justify-center p-5 lg:sticky lg:top-0 lg:h-[calc(100svh-76px)] ${background}`}
      >
        <img
          src={image}
          alt={shirt.name}
          className="aspect-5/6 h-full max-w-full object-contain"
        />
      </div>

      <div className="space-y-7 px-5 py-7 md:px-10 lg:px-7">
        <Link to="/shirts" className="inline-block text-muted hover:text-paper">
          All shirts
        </Link>
        <div className="space-y-3 wrap-anywhere">
          <h1 className="text-[32px] leading-[1.02] font-black font-stretch-expanded tracking-[-0.03em] uppercase">
            {shirt.name}
          </h1>
          <p className="text-xl font-extrabold">
            {formatPrice(shirt.priceEtb)}
          </p>
          <p className="text-muted">{shirt.description}</p>
        </div>
        <AddToCart shirt={shirt} />
      </div>
    </main>
  );
}
