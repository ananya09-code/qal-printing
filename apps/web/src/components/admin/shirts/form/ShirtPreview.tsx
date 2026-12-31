import type { ShirtDetails } from "../../../../lib/adminShirts";
import { formatPrice } from "../../../../lib/formatPrice";
import { shirtImage } from "../../../../lib/shirtImage";

type ShirtPreviewProps = {
  details: ShirtDetails;
  // A photo that was chosen but not saved yet
  newPhotoUrl?: string;
};

export function ShirtPreview({ details, newPhotoUrl }: ShirtPreviewProps) {
  const { image, background } = shirtImage(details);

  return (
    <section>
      <div className={`px-[24%] py-3.5 ${background}`}>
        <img
          src={newPhotoUrl ?? image}
          alt=""
          className="aspect-5/6 w-full object-contain"
        />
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
