import {
  type PeriodSales,
  type SalesPeriod,
  totalEtb,
} from "../../../lib/adminSales";
import { longDate } from "../../../lib/salesDates";
import { useT, useLanguage } from "../../../lib/language";

type SalesTableProps = { by: SalesPeriod; periods: PeriodSales[] };

// The numbers of the chart, newest first
export function SalesTable({ by, periods }: SalesTableProps) {
  const language = useLanguage();
  const t = useT();
  return (
    <details className="max-w-200">
      <summary className="flex min-h-11 w-fit cursor-pointer items-center font-bold underline decoration-2 underline-offset-4">
        {t("All the numbers")}
      </summary>
      <table className="mt-2 w-full text-right text-sm tabular-nums md:text-base">
        <caption className="pb-2 text-left text-muted">
          {t("Money in ETB")}
        </caption>
        <thead>
          <tr className="border-b border-field align-bottom">
            <th scope="col" className="py-2 text-left capitalize">
              {t(by)}
            </th>
            <th scope="col" className="py-2 pl-2">
              {t("Orders")}
            </th>
            <th scope="col" className="py-2 pl-2">
              {t("Paid")}
            </th>
            <th scope="col" className="py-2 pl-2">
              {t("To collect")}
            </th>
            <th scope="col" className="py-2 pl-2">
              {t("Total")}
            </th>
          </tr>
        </thead>
        <tbody>
          {periods.toReversed().map((period) => (
            <tr key={period.startsOn} className="border-b border-line">
              <th scope="row" className="py-2.5 text-left font-medium">
                {longDate(period.startsOn, by, language)}
              </th>
              <td className="pl-2">{period.orderCount}</td>
              <td className="pl-2">{period.paidEtb.toLocaleString("en-US")}</td>
              <td className="pl-2">
                {period.toCollectEtb.toLocaleString("en-US")}
              </td>
              <td className="pl-2 font-bold">
                {totalEtb(period).toLocaleString("en-US")}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}
