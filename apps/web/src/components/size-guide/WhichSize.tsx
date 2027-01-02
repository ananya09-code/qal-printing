import { useState } from "react";
import { useT } from "../../lib/language";
import { useShop, useShopTexts } from "../../lib/shop";
import { Dialog } from "../Dialog";
import { hasSizeChart, SizeTable } from "./SizeTable";

// A link next to the sizes that opens the measurements. Shows nothing until the
// owner has measured the shirts.
export function WhichSize() {
  const [isOpen, setIsOpen] = useState(false);
  const shop = useShop();
  const { modelNote } = useShopTexts();
  const t = useT();
  if (!shop || (!hasSizeChart(shop) && !modelNote)) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="-my-3 min-h-11 text-[15px] font-semibold underline hover:text-gold"
      >
        {t("Which size?")}
      </button>
      {isOpen && (
        <Dialog title={t("Which size?")} onClose={() => setIsOpen(false)}>
          {hasSizeChart(shop) && <SizeTable chart={shop.sizeChart} />}
          {modelNote && <p>{modelNote}</p>}
          <HowToMeasure />
        </Dialog>
      )}
    </>
  );
}

export function HowToMeasure() {
  const t = useT();
  return (
    <p className="text-sm text-muted">
      {t(
        "These are the sizes of the shirt, not of your body. Lay a shirt you like flat, measure around the chest and from the neck down, and pick the closest one.",
      )}
    </p>
  );
}
