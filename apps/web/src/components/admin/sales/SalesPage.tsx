import { useSuspenseQuery } from "@tanstack/react-query";
import { getRouteApi, Link } from "@tanstack/react-router";
import { ArrowRight, ChartColumn } from "lucide-react";
import { adminSalesQuery, type SalesPeriod } from "../../../lib/adminSales";
import { formatPrice } from "../../../lib/formatPrice";
import { AdminEmpty } from "../AdminEmpty";
import { AdminHeading } from "../AdminHeading";
import { BestSellers } from "./BestSellers";
import { CurrentSalesCard } from "./CurrentSalesCard";
import { countOrders } from "./countOrders";
import { SalesChart } from "./SalesChart";
import { SalesPeriodPicker } from "./SalesPeriodPicker";
import { SalesTable } from "./SalesTable";

const route = getRouteApi("/admin/sales");

const unitNames: Record<SalesPeriod, string> = {
  day: "days",
  week: "weeks",
  month: "months",
};

export function SalesPage() {
  const { by } = route.useLoaderDeps();
  const { data } = useSuspenseQuery(adminSalesQuery(by));
  const { current, all, overTime, bestSellers } = data;

  if (all.orderCount === 0) {
    return (
      <>
        <AdminHeading>Sales</AdminHeading>
        <AdminEmpty icon={ChartColumn} title="No sales yet">
          When a customer orders, you will see the money and the best-selling
          shirts here.
        </AdminEmpty>
      </>
    );
  }

  const timeShown = `last ${overTime.length} ${unitNames[by]}`;
  const hasSales = overTime.some((period) => period.orderCount > 0);

  return (
    <>
      <AdminHeading>Sales</AdminHeading>

      <section aria-label="Sales now" className="space-y-4">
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
                {formatPrice(all.toCollectEtb)} still to collect
              </b>
              From {countOrders(all.unpaidCount)}, old and new. See who has not
              paid.
            </span>
            <ArrowRight aria-hidden="true" className="shrink-0" />
          </Link>
        ) : (
          <b>Every order is paid.</b>
        )}
      </section>

      <section aria-labelledby="over-time" className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id="over-time" className="text-xl font-extrabold">
            Sales, {timeShown}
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
            title={`No sales in the ${timeShown}`}
          />
        )}
      </section>

      {hasSales && (
        <section aria-labelledby="best-sellers" className="max-w-160 space-y-3">
          <h2 id="best-sellers" className="text-xl font-extrabold">
            Best sellers, {timeShown}
          </h2>
          <BestSellers shirts={bestSellers} />
        </section>
      )}

      <section
        aria-labelledby="what-counts"
        className="max-w-160 space-y-2 text-[15px] text-muted"
      >
        <h2 id="what-counts" className="font-bold text-paper">
          What counts as a sale?
        </h2>
        <p>
          Every order counts on the day the customer placed it. Cancelled orders
          don't count.
        </p>
        <p>
          The money is the price of the shirts when they were ordered, without
          delivery. "Paid" means the order is marked as paid. "To collect" means
          it is not paid yet.
        </p>
        <p>Days start at midnight in Ethiopia, and weeks start on Monday.</p>
      </section>
    </>
  );
}
