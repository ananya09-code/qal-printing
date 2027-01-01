import type { AdminOrder } from "../../../lib/adminOrders";

const isSameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();

// "Called 2 times, last at 14:10"
export function MissedCalls({ order }: { order: AdminOrder }) {
  const { missedCalls, lastCalledAt } = order;
  if (missedCalls === 0 || !lastCalledAt) return null;

  const last = new Date(lastCalledAt);
  const time = last.toLocaleTimeString("en-GB", { timeStyle: "short" });
  const day = last.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });

  return (
    <p className="font-semibold text-gold-light">
      No answer. Called {missedCalls === 1 ? "once" : `${missedCalls} times`},
      last {isSameDay(last, new Date()) ? `at ${time}` : `on ${day}`}.
    </p>
  );
}
