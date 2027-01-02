import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import {
  type AdminShirt,
  adminShirtsQuery,
  type ShirtDetails,
  updateShirt,
} from "../../../../lib/adminShirts";
import { useFormatPrice } from "../../../../lib/formatPrice";
import { shirtImage } from "../../../../lib/shirtImage";
import { buttonStyles } from "../../../buttonStyles";
import { ErrorText } from "../../../ErrorText";
import { Photo } from "../../../Photo";
import { SizeStock } from "./SizeStock";
import { useT, useErrorText } from "../../../../lib/language";
import { useShirtCategory, useShirtName } from "../../../../lib/shirtText";

const tagStyle =
  "inline-flex min-h-7 items-center rounded bg-charcoal px-2.5 text-sm font-bold whitespace-nowrap";
const buttonStyle = `${buttonStyles.outline} min-h-11 px-4 text-[15px]`;

// Deleting is on the shirt's own page, out of reach of a wrong tap.
type ShirtRowProps = { shirt: AdminShirt; moveButtons: ReactNode };

export function ShirtRow({ shirt, moveButtons }: ShirtRowProps) {
  const shirtName = useShirtName();
  const errorText = useErrorText();
  const formatPrice = useFormatPrice();
  const t = useT();
  const { image, background } = shirtImage(shirt);
  const shirtCategory = useShirtCategory();
  const queryClient = useQueryClient();

  const change = useMutation({
    mutationFn: (changes: Partial<ShirtDetails>) =>
      updateShirt(shirt.slug, { ...shirt, ...changes }),
    onSuccess: () => queryClient.invalidateQueries(adminShirtsQuery),
  });

  return (
    <li className="space-y-3 border-b border-line py-4">
      <div className="flex items-start justify-between gap-2 sm:gap-4">
        <Link
          to="/admin/shirts/$slug/edit"
          params={{ slug: shirt.slug }}
          className="group flex min-w-0 flex-1 items-center gap-3"
        >
          <Photo
            src={image}
            alt=""
            className={`aspect-5/6 w-14 shrink-0 object-contain p-1 ${background}`}
          />
          <span className="min-w-0 space-y-1">
            <b className="block wrap-anywhere group-hover:underline">
              {shirtName(shirt)}
            </b>
            <span className="block text-sm text-muted">
              {formatPrice(shirt.priceEtb)}
              {t(",")} {shirt.colors.map((color) => t(color)).join(t(" and "))}
              {shirt.category && `${t(",")} ${shirtCategory(shirt)}`}
            </span>
            {(!shirt.isInStock || !shirt.isVisible) && (
              <span className="flex flex-wrap gap-2">
                {!shirt.isInStock && (
                  <span className={tagStyle}>{t("Out of stock")}</span>
                )}
                {!shirt.isVisible && (
                  <span className={tagStyle}>{t("Hidden")}</span>
                )}
              </span>
            )}
          </span>
        </Link>
        {moveButtons}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <SizeStock
          shirt={shirt}
          isBusy={change.isPending}
          onChange={(soldOutSizes) => change.mutate({ soldOutSizes })}
        />
        <button
          type="button"
          disabled={change.isPending}
          onClick={() => change.mutate({ isInStock: !shirt.isInStock })}
          className={buttonStyle}
        >
          {shirt.isInStock ? t("All sold out") : t("Back in stock")}
        </button>
        <button
          type="button"
          disabled={change.isPending}
          onClick={() => change.mutate({ isVisible: !shirt.isVisible })}
          className={buttonStyle}
        >
          {shirt.isVisible ? t("Hide") : t("Show")}
        </button>
        <Link
          to="/admin/shirts/$slug/edit"
          params={{ slug: shirt.slug }}
          className={buttonStyle}
        >
          {t("Edit")}
        </Link>
      </div>
      {change.isError && <ErrorText>{errorText(change.error)}</ErrorText>}
    </li>
  );
}
