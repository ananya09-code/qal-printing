import { useSuspenseQuery } from "@tanstack/react-query";
import { getRouteApi, Link } from "@tanstack/react-router";
import { ArrowRight, ChartColumn } from "lucide-react";
import { adminSalesQuery, type SalesPeriod } from "../../../lib/adminSales";
import { useFormatPrice } from "../../../lib/formatPrice";
import { AdminEmpty } from "../AdminEmpty";
import { AdminHeading } from "../AdminHeading";
import { BestSellers } from "./BestSellers";
import { CurrentSalesCard } from "./CurrentSalesCard";
import { countOrders } from "./countOrders";
import { SalesChart } from "./SalesChart";
import { SalesPeriodPicker } from "./SalesPeriodPicker";
import { SalesTable } from "./SalesTable";
import { useT } from "../../../lib/language";

const route = getRouteApi("/admin/sales");

const timeTexts: Record<SalesPeriod, string> = {
  day: "last {count} days",
  week: "last {count} weeks",
  month: "last {count} months",
};

export function SalesPage() {
  const formatPrice = useFormatPrice();
  const t = useT();
  const { by } = route.useLoaderDeps();
  const { data } = useSuspenseQuery(adminSalesQuery(by));
  const { current, all, overTime, bestSellers } = data;

  if (all.orderCount === 0) {
    return (
      <>
        <AdminHeading>{t("Sales")}</AdminHeading>
        <AdminEmpty icon={ChartColumn} title={t("No sales yet")}>
          {t(
            "When a customer orders, you will see the money and the best-selling shirts here.",
          )}
        </AdminEmpty>
      </>
    );
  }

  const timeShown = t(timeTexts[by], { count: overTime.length });
  const hasSales = overTime.some((period) => period.orderCount > 0);

  return (
    <>
      <AdminHeading>{t("Sales")}</AdminHeading>

      <section aria-label={t("Sales now")} className="space-y-4">
        <div className="grid gap-3 lg:grid-cols-3 lg:gap-4">
          {current.map((sales) => (
            <CurrentSalesCard key={sales.period} sales={sales} />
          ))}
        </div>
        {all.unpaidCount > 0 ? (
          <Link
            to="/admin/orders"
            search={{ status: "unpaid" }}
            className="flex items-center justify-between gap-4 rounded-md border-2 border-gold p-4 hover:bg-charcoal"
          >
            <span>
              <b className="block text-xl">
                {t("{price} still to collect", {
                  price: formatPrice(all.toCollectEtb),
                })}
              </b>
              {t("From {orders}, old and new. See who has not paid.", {
                orders: countOrders(all.unpaidCount, t),
              })}
            </span>
            <ArrowRight aria-hidden="true" className="shrink-0" />
          </Link>
        ) : (
          <b>{t("Every order is paid.")}</b>
        )}
      </section>

      <section aria-labelledby="over-time" className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id="over-time" className="text-xl font-extrabold">
            {t("Sales, {time}", { time: timeShown })}
          </h2>
          <SalesPeriodPicker chosen={by} />
        </div>
        {hasSales ? (
          <>
            <SalesChart key={by} by={by} periods={overTime} />
            <SalesTable by={by} periods={overTime} />
          </>
        ) : (
          <AdminEmpty
            icon={ChartColumn}
            title={t("No sales in the {time}", { time: timeShown })}
          />
        )}
      </section>

      {hasSales && (
        <section aria-labelledby="best-sellers" className="max-w-160 space-y-3">
          <h2 id="best-sellers" className="text-xl font-extrabold">
            {t("Best sellers, {time}", { time: timeShown })}
          </h2>
          <BestSellers shirts={bestSellers} />
        </section>
      )}

      <section
        aria-labelledby="what-counts"
        className="max-w-160 space-y-2 text-[15px] text-muted"
      >
        <h2 id="what-counts" className="font-bold text-paper">
          {t("What counts as a sale?")}
        </h2>
        <p>
          {t(
            "Every order counts on the day the customer placed it. Cancelled orders don't count.",
          )}
        </p>
        <p>
          {t(
            'The money is the price of the shirts when they were ordered, without delivery. "Paid" means the order is marked as paid. "To collect" means it is not paid yet.',
          )}
        </p>
        <p>
          {t("Days start at midnight in Ethiopia, and weeks start on Monday.")}
        </p>
      </section>
    </>
  );
}
