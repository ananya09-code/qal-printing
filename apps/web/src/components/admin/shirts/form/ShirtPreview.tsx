import type { ShirtDetails } from "../../../../lib/adminShirts";
import { blankShirtFor } from "../../../../lib/blankShirts";
import { formatPrice } from "../../../../lib/formatPrice";

export function ShirtPreview({ details }: { details: ShirtDetails }) {
  const { image, background } = blankShirtFor(details.colors);

  return (
    <section>
      <div className={`px-[24%] py-3.5 ${background}`}>
        <img src={image} alt="" className="aspect-5/6 w-full" />
      </div>
      <div className="bg-charcoal p-4 wrap-anywhere">
        <h2 className="font-bold">What customers see</h2>
        <p>
          {details.name || "No name yet"}, {formatPrice(details.priceEtb)}
        </p>
      </div>
    </section>
  );
}
