import type { SalesPeriod } from "./adminSales";
import { dateLocale } from "./formatDay";
import { type Language, translate } from "./language";

// Every date on the Sales page is written here. To use another calendar, change
// only this file.

// The API sends days as "2026-12-31", already in Ethiopian time. Reading and
// writing them in UTC keeps them on the same day in every browser.
const format = (
  day: string,
  language: Language,
  options: Intl.DateTimeFormatOptions,
) =>
  new Intl.DateTimeFormat(dateLocale(language), {
    ...options,
    timeZone: "UTC",
  }).format(new Date(day));

// Under the chart, such as "31 Dec" or "Dec"
export const shortDate = (
  startsOn: string,
  by: SalesPeriod,
  language: Language,
) =>
  by === "month"
    ? format(startsOn, language, { month: "short" })
    : format(startsOn, language, { day: "numeric", month: "short" });

// Such as "Thu 31 Dec", "Week of 28 Dec" or "December 2026"
export function longDate(
  startsOn: string,
  by: SalesPeriod,
  language: Language,
) {
  if (by === "month") {
    return format(startsOn, language, { month: "long", year: "numeric" });
  }
  if (by === "week") {
    const date = shortDate(startsOn, by, language);
    return translate(language, "Week of {date}", { date });
  }
  return `${format(startsOn, language, { weekday: "short" })} ${shortDate(startsOn, by, language)}`;
}
