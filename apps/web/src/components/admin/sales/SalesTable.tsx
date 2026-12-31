import {
  type PeriodSales,
  type SalesPeriod,
  totalEtb,
} from "../../../lib/adminSales";
import { longDate } from "../../../lib/salesDates";

type SalesTableProps = { by: SalesPeriod; periods: PeriodSales[] };

// The numbers of the chart, newest first
export function SalesTable({ by, periods }: SalesTableProps) {
  return (
    <details className="max-w-200">
      <summary className="flex min-h-11 w-fit cursor-pointer items-center font-bold underline decoration-2 underline-offset-4">
        All the numbers
      </summary>
      <table className="mt-2 w-full text-right text-sm tabular-nums md:text-base">
        <caption className="pb-2 text-left text-muted">Money in ETB</caption>
        <thead>
          <tr className="border-b border-field align-bottom">
            <th scope="col" className="py-2 text-left capitalize">
              {by}
            </th>
            <th scope="col" className="py-2 pl-2">
              Orders
            </th>
            <th scope="col" className="py-2 pl-2">
              Paid
            </th>
            <th scope="col" className="py-2 pl-2">
              To collect
            </th>
            <th scope="col" className="py-2 pl-2">
              Total
            </th>
          </tr>
        </thead>
        <tbody>
          {periods.toReversed().map((period) => (
            <tr key={period.startsOn} className="border-b border-line">
              <th scope="row" className="py-2.5 text-left font-medium">
                {longDate(period.startsOn, by)}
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
