import { useState } from "react";
import {
  type PeriodSales,
  type SalesPeriod,
  totalEtb,
} from "../../../lib/adminSales";
import { useFormatPrice } from "../../../lib/formatPrice";
import { longDate, shortDate } from "../../../lib/salesDates";
import { countOrders } from "./countOrders";
import { findChartTop } from "./findChartTop";
import { MoneySplit, moneyStyles } from "./MoneySplit";
import { useT } from "../../../lib/language";
import { useLanguage } from "../../../lib/language";

// There is only room for a date under every fourth column.
const dateEvery = 4;
// A finger can't touch more columns than this on a phone.
const mostOnPhones = 7;

type SalesChartProps = { by: SalesPeriod; periods: PeriodSales[] };

// One column for each day, week or month. Touching or pointing at a column
// shows its numbers above the chart. It starts with the newest one.
export function SalesChart({ by, periods }: SalesChartProps) {
  const t = useT();
  const language = useLanguage();
  const formatPrice = useFormatPrice();
  const [chosenStart, setChosenStart] = useState<string>();
  const newest = periods.at(-1);
  const chosen =
    periods.find(({ startsOn }) => startsOn === chosenStart) ?? newest;
  if (!chosen) return null;

  const topEtb = findChartTop(Math.max(...periods.map(totalEtb)));
  const hideOnPhones = (index: number) =>
    index < periods.length - mostOnPhones ? "max-md:hidden" : "";
  const height = (etb: number) => `${(etb / topEtb) * 100}%`;

  return (
    <div className="max-w-200 space-y-4">
      <div aria-live="polite" className="space-y-1.5">
        <p>
          <b>{longDate(chosen.startsOn, by, language)}:</b>{" "}
          {countOrders(chosen.orderCount, t)}
          {t(",")} <b>{formatPrice(totalEtb(chosen))}</b>
        </p>
        <MoneySplit {...chosen} />
      </div>

      <div className="relative mt-6 ml-14 h-52">
        {[topEtb, topEtb / 2].map((etb) => (
          <div
            key={etb}
            className="absolute inset-x-0 h-0 border-t border-line"
            style={{ bottom: height(etb) }}
          >
            <span className="absolute right-full -translate-y-1/2 pr-2 text-[13px] text-muted">
              {etb.toLocaleString("en-US")}
            </span>
          </div>
        ))}
        <div className="absolute inset-0 flex border-b border-field">
          {periods.map((period, index) => (
            <button
              key={period.startsOn}
              type="button"
              aria-label={`${longDate(period.startsOn, by, language)}: ${countOrders(period.orderCount, t)}${t(",")} ${formatPrice(totalEtb(period))}`}
              aria-pressed={period === chosen}
              onClick={() => setChosenStart(period.startsOn)}
              onFocus={() => setChosenStart(period.startsOn)}
              onPointerEnter={() => setChosenStart(period.startsOn)}
              className={`flex h-full flex-1 flex-col items-center justify-end gap-0.5 rounded-t aria-pressed:bg-paper/10 ${hideOnPhones(index)}`}
            >
              {period.toCollectEtb > 0 && (
                <span
                  className={`w-3/5 max-w-6 rounded-t ${moneyStyles.toCollect}`}
                  style={{ height: height(period.toCollectEtb) }}
                />
              )}
              {period.paidEtb > 0 && (
                <span
                  className={`w-3/5 max-w-6 ${period.toCollectEtb > 0 ? "" : "rounded-t"} ${moneyStyles.paid}`}
                  style={{ height: height(period.paidEtb) }}
                />
              )}
            </button>
          ))}
        </div>
      </div>

      <div aria-hidden className="-mt-2 ml-14 flex h-5 text-[13px] text-muted">
        {periods.map(({ startsOn }, index) => (
          <span
            key={startsOn}
            className={`flex flex-1 justify-center ${hideOnPhones(index)}`}
          >
            {(periods.length - 1 - index) % dateEvery === 0 && (
              <span className="flex w-0 justify-center whitespace-nowrap">
                {shortDate(startsOn, by, language)}
              </span>
            )}
          </span>
        ))}
      </div>
      {periods.length > mostOnPhones && (
        <p className="text-sm text-muted md:hidden">
          {t(
            'The chart shows the newest {count}. The rest is under "All the numbers".',
            { count: mostOnPhones },
          )}
        </p>
      )}
    </div>
  );
}
