import { useT } from "../../lib/language";
import type { Shirt } from "../../lib/shirts";

type SizePickerProps = {
  shirt: Shirt;
  size: string;
  onChange: (size: string) => void;
};

// Changes the size of a shirt that is already in the cart
export function SizePicker({ shirt, size, onChange }: SizePickerProps) {
  const t = useT();
  // The size they have stays in the list, also when the shop has no more of it.
  const isGone = !shirt.sizes.includes(size);

  return (
    <label className="flex items-center justify-between gap-4 text-[15px] font-semibold">
      {t("Size")}
      <select
        value={size}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-12.5 min-w-32 rounded-md border-[1.5px] border-field bg-ink px-3 font-bold"
      >
        {isGone && (
          <option value={size} disabled>
            {size}
          </option>
        )}
        {shirt.sizes.map((option) => {
          const isSoldOut = shirt.soldOutSizes.includes(option);
          return (
            <option key={option} value={option} disabled={isSoldOut}>
              {isSoldOut ? `${option}${t(",")} ${t("sold out")}` : option}
            </option>
          );
        })}
      </select>
    </label>
  );
}
