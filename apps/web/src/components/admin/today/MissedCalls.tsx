import type { AdminOrder } from "../../../lib/adminOrders";

import { dateLocale } from "../../../lib/formatDay";
import { useT } from "../../../lib/language";
import { useLanguage } from "../../../lib/language";

const isSameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();

// "No answer. Calls: 2, last at 14:10."
export function MissedCalls({ order }: { order: AdminOrder }) {
  const t = useT();
  const language = useLanguage();
  const { missedCalls, lastCalledAt } = order;
  if (missedCalls === 0 || !lastCalledAt) return null;

  const last = new Date(lastCalledAt);
  const time = last.toLocaleTimeString(dateLocale(language), {
    timeStyle: "short",
  });
  const day = last.toLocaleDateString(dateLocale(language), {
    day: "numeric",
    month: "short",
  });

  return (
    <p className="font-semibold text-gold-light">
      {t(
        isSameDay(last, new Date())
          ? "No answer. Calls: {count}, last at {time}."
          : "No answer. Calls: {count}, last on {day}.",
        { count: missedCalls, time, day },
      )}
    </p>
  );
}
