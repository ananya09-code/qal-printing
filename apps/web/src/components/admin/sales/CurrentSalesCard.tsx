import {
  type CurrentSales,
  type SalesPeriod,
  totalEtb,
} from "../../../lib/adminSales";
import { formatPrice } from "../../../lib/formatPrice";
import { countOrders } from "./countOrders";

const texts: Record<SalesPeriod, { title: string; before: string }> = {
  day: { title: "Today", before: "yesterday" },
  week: { title: "This week", before: "last week" },
  month: { title: "This month", before: "last month" },
};

// Compares with the time before, up to the same moment.
function compare(nowEtb: number, previousEtb: number, before: string) {
  if (nowEtb === previousEtb) return `Same as ${before} at this time`;
  const difference = formatPrice(Math.abs(nowEtb - previousEtb));
  const direction = nowEtb > previousEtb ? "more" : "less";
  return `${difference} ${direction} than ${before} at this time`;
}

export function CurrentSalesCard({ sales }: { sales: CurrentSales }) {
  const { title, before } = texts[sales.period];
  const soldEtb = totalEtb(sales);

  return (
    <article className="space-y-2.5 rounded-md bg-charcoal p-4.5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-bold">{title}</h2>
        <span className="font-semibold">{countOrders(sales.orderCount)}</span>
      </div>
      {/* Only what is really there is big. */}
      <p>
        <span className="block text-[32px] leading-tight font-black text-gold">
          {formatPrice(sales.paidEtb)}
        </span>
        <b>paid</b>
      </p>
      <p>
        <b className="text-xl">{formatPrice(sales.toCollectEtb)}</b> to collect
      </p>
      <p className="text-sm text-muted">
        All orders: {formatPrice(soldEtb)}, without delivery
      </p>
      <p className="text-sm text-muted">
        {compare(soldEtb, sales.previousEtb, before)}
      </p>
    </article>
  );
}
