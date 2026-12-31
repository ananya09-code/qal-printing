import type { SalesPeriod } from "./adminSales";

// Every date on the Sales page is written here. To use another calendar, change
// only this file.

// The API sends days as "2026-12-31", already in Ethiopian time. Reading and
// writing them in UTC keeps them on the same day in every browser.
const format = (day: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "UTC" }).format(
    new Date(day),
  );

// Under the chart, such as "31 Dec" or "Dec"
export const shortDate = (startsOn: string, by: SalesPeriod) =>
  by === "month"
    ? format(startsOn, { month: "short" })
    : format(startsOn, { day: "numeric", month: "short" });

// Such as "Thu 31 Dec", "Week of 28 Dec" or "December 2026"
export function longDate(startsOn: string, by: SalesPeriod) {
  if (by === "month") {
    return format(startsOn, { month: "long", year: "numeric" });
  }
  if (by === "week") return `Week of ${shortDate(startsOn, by)}`;
  return `${format(startsOn, { weekday: "short" })} ${shortDate(startsOn, by)}`;
}
