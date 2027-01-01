import { orderPreviewLink } from "../../../lib/adminOrders";
import type { BestSeller } from "../../../lib/adminSales";
import { formatPrice } from "../../../lib/formatPrice";
import { shirtImage } from "../../../lib/shirtImage";
import { Photo } from "../../Photo";

export function BestSellers({ shirts }: { shirts: BestSeller[] }) {
  return (
    <ol>
      {shirts.map((shirt) => {
        // Custom designs all look different, so they get a blank shirt.
        const { image, background } = shirtImage({
          colors: shirt.isCustom ? ["black"] : [shirt.color],
          photoId: null,
        });

        return (
          <li
            key={shirt.itemId}
            className="flex items-center gap-3.5 border-b border-line py-3"
          >
            {/* From the order, so a shirt that was deleted has a picture too */}
            <Photo
              src={shirt.isCustom ? image : orderPreviewLink(shirt.itemId)}
              alt=""
              className={`aspect-5/6 w-14 shrink-0 object-contain p-1 ${background}`}
            />
            <span className="min-w-0 flex-1">
              <b className="block wrap-anywhere">
                {shirt.isCustom ? "Custom designs" : shirt.name}
              </b>
              <span className="block text-sm text-muted">
                {shirt.isCustom && "All together, "}
                {formatPrice(shirt.totalEtb)}
              </span>
            </span>
            <span className="shrink-0">
              <b className="text-xl font-black">{shirt.soldCount}</b> sold
            </span>
          </li>
        );
      })}
    </ol>
  );
}
