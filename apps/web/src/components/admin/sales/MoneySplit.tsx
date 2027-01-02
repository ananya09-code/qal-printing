import { formatPrice } from "../../../lib/formatPrice";

// The same looks as in the chart: full is paid, empty is still to collect.
export const moneyStyles = {
  paid: "bg-(--border-color-gold)",
  toCollect: "border-[1.5px] border-muted",
};

type MoneySplitProps = { paidEtb: number; toCollectEtb: number };

export function MoneySplit({ paidEtb, toCollectEtb }: MoneySplitProps) {
  return (
    <dl className="flex flex-wrap gap-x-5 gap-y-1 text-[15px]">
      <div className="flex items-center gap-2">
        <span className={`size-3 rounded-sm ${moneyStyles.paid}`} />
        <dt>Paid</dt>
        <dd className="font-bold">{formatPrice(paidEtb)}</dd>
      </div>
      <div className="flex items-center gap-2">
        <span className={`size-3 rounded-sm ${moneyStyles.toCollect}`} />
        <dt>To collect</dt>
        <dd className="font-bold">{formatPrice(toCollectEtb)}</dd>
      </div>
    </dl>
  );
}
