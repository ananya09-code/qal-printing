import {
  type CurrentSales,
  type SalesPeriod,
  totalEtb,
} from "../../../lib/adminSales";
import { useFormatPrice } from "../../../lib/formatPrice";
import { countOrders } from "./countOrders";
import { useT } from "../../../lib/language";

const texts: Record<SalesPeriod, { title: string; before: string }> = {
  day: { title: "Today", before: "yesterday" },
  week: { title: "This week", before: "last week" },
  month: { title: "This month", before: "last month" },
};

// Compares with the time before, up to the same moment.
function compare(nowEtb: number, previousEtb: number) {
  if (nowEtb === previousEtb) return "Same as {before} at this time";
  return nowEtb > previousEtb
    ? "{price} more than {before} at this time"
    : "{price} less than {before} at this time";
}

export function CurrentSalesCard({ sales }: { sales: CurrentSales }) {
  const formatPrice = useFormatPrice();
  const t = useT();
  const { title, before } = texts[sales.period];
  const soldEtb = totalEtb(sales);

  return (
    <article className="space-y-2.5 rounded-md bg-charcoal p-4.5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-bold">{t(title)}</h2>
        <span className="font-semibold">
          {countOrders(sales.orderCount, t)}
        </span>
      </div>
      {/* Only what is really there is big. */}
      <p>
        <span className="block text-[32px] leading-tight font-black text-gold">
          {formatPrice(sales.paidEtb)}
        </span>
        <b>{t("paid")}</b>
      </p>
      <p>
        <b className="text-xl">{formatPrice(sales.toCollectEtb)}</b>{" "}
        {t("to collect")}
      </p>
      <p className="text-sm text-muted">
        {t("All orders: {price}, without delivery", {
          price: formatPrice(soldEtb),
        })}
      </p>
      <p className="text-sm text-muted">
        {t(compare(soldEtb, sales.previousEtb), {
          before: t(before),
          price: formatPrice(Math.abs(soldEtb - sales.previousEtb)),
        })}
      </p>
    </article>
  );
}
