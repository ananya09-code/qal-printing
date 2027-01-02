import type { AdminShirt } from "../../../../lib/adminShirts";
import { useT } from "../../../../lib/language";
import { useShirtName } from "../../../../lib/shirtText";

type SizeStockProps = {
  shirt: AdminShirt;
  isBusy: boolean;
  onChange: (soldOutSizes: string[]) => void;
};

// Tap a size when it has run out, and again when it is back.
export function SizeStock({ shirt, isBusy, onChange }: SizeStockProps) {
  const shirtName = useShirtName();
  const t = useT();
  const { sizes, soldOutSizes } = shirt;

  return (
    <div
      role="group"
      aria-label={t("Sizes of {name} that are in stock", {
        name: shirtName(shirt),
      })}
      className="flex flex-wrap gap-1.5"
    >
      {sizes.map((size) => {
        const isSoldOut = soldOutSizes.includes(size);
        return (
          <button
            key={size}
            type="button"
            aria-pressed={!isSoldOut}
            aria-label={`${size}${t(",")} ${isSoldOut ? t("sold out") : t("in stock")}`}
            disabled={isBusy}
            onClick={() =>
              onChange(
                isSoldOut
                  ? soldOutSizes.filter((other) => other !== size)
                  : [...soldOutSizes, size],
              )
            }
            className={`size-11 rounded-md border-[1.5px] font-bold ${isSoldOut ? "border-error text-error line-through" : "border-paper bg-paper text-ink"}`}
          >
            {size}
          </button>
        );
      })}
    </div>
  );
}
