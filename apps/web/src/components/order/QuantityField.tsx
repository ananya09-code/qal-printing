import { Minus, Plus } from "lucide-react";
import { maxQuantity } from "../../lib/cart";
import { useT } from "../../lib/language";

const buttonStyle =
  "flex size-12.5 items-center justify-center disabled:opacity-40";

type QuantityFieldProps = {
  quantity: number;
  onChange: (quantity: number) => void;
};

export function QuantityField({ quantity, onChange }: QuantityFieldProps) {
  const t = useT();

  return (
    <div className="flex items-center justify-between">
      <span className="text-[15px] font-semibold">{t("How many")}</span>
      <div className="flex items-center rounded-md border-[1.5px] border-field">
        <button
          type="button"
          aria-label={t("One less")}
          disabled={quantity === 1}
          onClick={() => onChange(quantity - 1)}
          className={buttonStyle}
        >
          <Minus size={20} />
        </button>
        <output className="min-w-8 text-center font-bold">{quantity}</output>
        <button
          type="button"
          aria-label={t("One more")}
          disabled={quantity === maxQuantity}
          onClick={() => onChange(quantity + 1)}
          className={buttonStyle}
        >
          <Plus size={20} />
        </button>
      </div>
    </div>
  );
}
