import { useFormatPrice } from "../../../lib/formatPrice";
import { shirtImage } from "../../../lib/shirtImage";
import type { Shirt } from "../../../lib/shirts";
import { Photo } from "../../Photo";
import { useT } from "../../../lib/language";
import { useShirtName } from "../../../lib/shirtText";

const nameSizes = {
  small:
    "bottom-2 left-3.5 text-[clamp(12.5px,3.45cqw,16px)] lg:bottom-4 lg:left-5 lg:text-[min(1.45cqw,18px)] lg:font-stretch-expanded",
  large:
    "bottom-4 left-5 text-[26px] lg:bottom-6 lg:left-7 lg:text-[min(3cqw,38px)] lg:font-stretch-expanded",
};

type PrintCardFaceProps = {
  shirt: Pick<
    Shirt,
    "name" | "nameAm" | "priceEtb" | "colors" | "photoId" | "isInStock"
  >;
  isLarge: boolean;
  // A photo that the owner has chosen but not saved yet
  newPhotoUrl?: string;
};

// What a shirt looks like in the shop. The owner sees it too while adding one.
export function PrintCardFace(props: PrintCardFaceProps) {
  const formatPrice = useFormatPrice();
  const t = useT();
  const shirtName = useShirtName();
  const { shirt, isLarge, newPhotoUrl } = props;
  const { image, background } = shirtImage(shirt);

  return (
    <div
      className={`group relative flex aspect-[1/1.06] items-start justify-center overflow-hidden rounded-md pt-[3%] ${background}`}
    >
      <Photo
        src={newPhotoUrl ?? image}
        alt=""
        loading="lazy"
        className="aspect-5/6 w-[68%] object-contain transition-transform duration-350 ease-[cubic-bezier(0.2,0.9,0.3,1)] group-hover:scale-107 group-hover:-rotate-4"
      />
      {!shirt.isInStock && (
        <span className="absolute top-2.5 right-2.5 rounded bg-ink px-2 py-1 text-xs font-bold text-paper lg:text-sm">
          {t("Out of stock")}
        </span>
      )}
      <span
        className={`absolute right-2.5 leading-tight font-bold ${isLarge ? nameSizes.large : nameSizes.small}`}
      >
        <b className="block font-black tracking-[-0.01em] uppercase">
          {shirtName(shirt)}
        </b>
        {formatPrice(shirt.priceEtb)}
      </span>
    </div>
  );
}
