import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  changeQuantity,
  type DesignLine,
  removeFromCart,
} from "../../lib/cart";
import { formatPrice } from "../../lib/formatPrice";
import type { SavedDesign } from "../../lib/savedDesigns";
import { QuantityField } from "../order/QuantityField";

const linkStyle =
  "flex min-h-11 items-center font-semibold underline hover:text-gold";

// A link to a file that is only in the browser
function useFileLink(file: Blob | undefined) {
  const [link, setLink] = useState<string>();
  useEffect(() => {
    if (!file) return;
    const newLink = URL.createObjectURL(file);
    setLink(newLink);
    return () => URL.revokeObjectURL(newLink);
  }, [file]);
  return link;
}

type DesignItemProps = {
  line: DesignLine;
  // Missing when this browser has deleted it
  design: SavedDesign | null;
  // For all of them together
  priceEtb: number;
  problem: string | null;
};

export function DesignItem(props: DesignItemProps) {
  const { line, design, priceEtb, problem } = props;
  const preview = useFileLink(design?.preview.file);

  return (
    <li className="grid grid-cols-[96px_minmax(0,1fr)] gap-4 border-t border-line py-5 md:grid-cols-[150px_minmax(0,1fr)] md:gap-6">
      <div className="self-start overflow-hidden rounded-md bg-[#a9a69f]">
        {preview ? (
          <img
            src={preview}
            alt="The front and back of your design"
            className="aspect-5/3 w-full object-contain"
          />
        ) : (
          <div className="aspect-5/3" />
        )}
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap justify-between gap-x-4 text-lg font-bold">
          <span>Your own design</span>
          {design && <span>{formatPrice(priceEtb)}</span>}
        </div>
        {design && (
          <p className="text-muted first-letter:uppercase">
            {design.color}, size {design.size}
          </p>
        )}
        {problem ? (
          <p className="font-semibold text-error">{problem}</p>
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
              Edit
            </Link>
          )}
          <button
            type="button"
            aria-label="Remove your own design"
            onClick={() => removeFromCart(line)}
            className={linkStyle}
          >
            Remove
          </button>
        </div>
      </div>
    </li>
  );
}
