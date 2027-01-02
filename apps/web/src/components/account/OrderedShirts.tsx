import { useQuery } from "@tanstack/react-query";
import type { CustomerOrder } from "../../lib/account";
import { useT } from "../../lib/language";
import { type OrderPreview, orderPreviewsQuery } from "../../lib/savedDesigns";
import { shirtImage } from "../../lib/shirtImage";
import { useFileLink } from "../cart/useFileLink";
import { Photo } from "../Photo";
import { useShirtName } from "../../lib/shirtText";

type OrderedShirt = CustomerOrder["shirts"][number];

// The API never sends the pictures of a customer's own design, because phone
// numbers are not checked. The browser that made the order still has them.
function matchPreviews(shirts: OrderedShirt[], previews: OrderPreview[]) {
  const left = [...previews];
  return shirts.map((shirt) => {
    if (shirt.photoId) return null;
    const index = left.findIndex(
      (preview) =>
        preview.color === shirt.color &&
        preview.size === shirt.size &&
        preview.quantity === shirt.quantity,
    );
    return index < 0 ? null : (left.splice(index, 1)[0] ?? null);
  });
}

type OrderedShirtsProps = {
  shirts: OrderedShirt[];
  // Missing in every other browser
  orderId: string | undefined;
};

export function OrderedShirts({ shirts, orderId = "" }: OrderedShirtsProps) {
  const { data: previews = [] } = useQuery({
    ...orderPreviewsQuery(orderId),
    enabled: orderId !== "" && shirts.some((shirt) => !shirt.photoId),
  });
  const matched = matchPreviews(shirts, previews);

  return (
    <ul className="space-y-3">
      {shirts.map((shirt, index) => (
        <ShirtRow key={index} shirt={shirt} preview={matched[index] ?? null} />
      ))}
    </ul>
  );
}

type ShirtRowProps = { shirt: OrderedShirt; preview: OrderPreview | null };

function ShirtRow({ shirt, preview }: ShirtRowProps) {
  const shirtName = useShirtName();
  const previewLink = useFileLink(preview?.file);
  const t = useT();
  const { image, background } = shirtImage({
    colors: [shirt.color],
    photoId: shirt.photoId,
  });

  return (
    <li className="flex items-center gap-4">
      {previewLink ? (
        <Photo
          src={previewLink}
          alt={t("The front and back of your design")}
          className="aspect-5/3 w-36 shrink-0 rounded-md bg-[#a9a69f] object-contain"
        />
      ) : (
        <Photo
          src={image}
          alt=""
          loading="lazy"
          className={`aspect-5/6 w-18 shrink-0 rounded-md object-contain p-1.5 ${background}`}
        />
      )}
      <p className="wrap-anywhere">
        <b className="block">{shirtName(shirt)}</b>
        <span className="text-muted">
          <span className="inline-block first-letter:uppercase">
            {t("{color}, size {size}", {
              color: t(shirt.color),
              size: shirt.size,
            })}
          </span>
          {t(",")} {t("{count} pcs", { count: shirt.quantity })}
        </span>
      </p>
    </li>
  );
}
