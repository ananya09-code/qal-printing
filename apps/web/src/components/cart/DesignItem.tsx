import { Link } from "@tanstack/react-router";
import { ZoomIn } from "lucide-react";
import { useState } from "react";
import {
  changeQuantity,
  type DesignLine,
  removeFromCart,
} from "../../lib/cart";
import { useFormatPrice } from "../../lib/formatPrice";
import { useT } from "../../lib/language";
import type { SavedDesign } from "../../lib/savedDesigns";
import { Dialog } from "../Dialog";
import { QuantityField } from "../order/QuantityField";
import { useFileLink } from "./useFileLink";

const linkStyle =
  "flex min-h-11 items-center font-semibold underline hover:text-gold";

type DesignItemProps = {
  line: DesignLine;
  // Missing when this browser has deleted it
  design: SavedDesign | null;
  // For all of them together
  priceEtb: number;
  problem: string | null;
};

export function DesignItem(props: DesignItemProps) {
  const formatPrice = useFormatPrice();
  const { line, design, priceEtb, problem } = props;
  const preview = useFileLink(design?.preview.file);
  const [isLarge, setIsLarge] = useState(false);
  const t = useT();

  return (
    <li className="grid gap-4 border-t border-line py-5 md:grid-cols-[300px_minmax(0,1fr)] md:gap-6">
      <div className="self-start overflow-hidden rounded-md bg-[#a9a69f]">
        {preview ? (
          <button
            type="button"
            aria-label={t("Make the picture bigger")}
            onClick={() => setIsLarge(true)}
            className="relative block w-full cursor-zoom-in"
          >
            <img
              src={preview}
              alt={t("The front and back of your design")}
              className="aspect-5/3 w-full object-contain"
            />
            <span className="absolute right-2 bottom-2 flex size-10 items-center justify-center rounded-full bg-ink">
              <ZoomIn size={18} aria-hidden="true" />
            </span>
          </button>
        ) : (
          <div className="aspect-5/3" />
        )}
      </div>
      {isLarge && (
        <Dialog
          title={t("Your own design")}
          isWide
          onClose={() => setIsLarge(false)}
        >
          {/* Wider than a phone, so people can move it to look closely. */}
          <div className="overflow-auto rounded-md bg-[#a9a69f]">
            <img
              src={preview}
              alt={t("The front and back of your design")}
              className="w-[220%] max-w-none md:w-full"
            />
          </div>
        </Dialog>
      )}

      <div className="space-y-3">
        <div className="flex flex-wrap justify-between gap-x-4 text-lg font-bold">
          <span>{t("Your own design")}</span>
          {design && <span>{formatPrice(priceEtb)}</span>}
        </div>
        {design && (
          <p className="text-muted first-letter:uppercase">
            {t("{color}, size {size}", {
              color: t(design.color),
              size: design.size,
            })}
          </p>
        )}
        {problem ? (
          <p className="font-semibold text-error">{t(problem)}</p>
        ) : (
          <QuantityField
            quantity={line.quantity}
            onChange={(quantity) => changeQuantity(line, quantity)}
          />
        )}
        <div className="flex gap-6">
          {design && (
            <Link
              to="/create"
              search={{ design: line.designId }}
              className={linkStyle}
            >
              {t("Edit")}
            </Link>
          )}
          <button
            type="button"
            aria-label={t("Remove your own design")}
            onClick={() => removeFromCart(line)}
            className={linkStyle}
          >
            {t("Remove")}
          </button>
        </div>
      </div>
    </li>
  );
}
