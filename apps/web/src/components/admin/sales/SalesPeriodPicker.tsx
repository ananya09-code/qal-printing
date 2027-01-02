import { Link } from "@tanstack/react-router";
import { type SalesPeriod, salesPeriods } from "../../../lib/adminSales";
import { useT } from "../../../lib/language";

export function SalesPeriodPicker({ chosen }: { chosen: SalesPeriod }) {
  const t = useT();
  return (
    <nav aria-label={t("Show sales by")} className="flex gap-2">
      {salesPeriods.map((period) => (
        <Link
          key={period}
          to="/admin/sales"
          search={{ by: period }}
          resetScroll={false}
          aria-current={period === chosen ? "true" : undefined}
          className="flex min-h-11.5 items-center rounded-md border-[1.5px] border-field px-3.5 font-bold capitalize aria-[current]:border-paper aria-[current]:bg-paper aria-[current]:text-ink"
        >
          {t(period)}
        </Link>
      ))}
    </nav>
  );
}
