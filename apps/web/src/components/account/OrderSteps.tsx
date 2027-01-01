import type { CustomerOrder } from "../../lib/account";
import { formatDay } from "../../lib/formatDay";
import { useLanguage, useT } from "../../lib/language";
import { useShop } from "../../lib/shop";

const dayMs = 24 * 60 * 60 * 1000;

// How many steps are reached, and what happens now. Cancelled orders have none.
const progress: Record<
  CustomerOrder["status"],
  { reached: number; text: string }
> = {
  placed: { reached: 1, text: "We will call you to confirm it." },
  confirmed: { reached: 1, text: "It is confirmed. We will print it soon." },
  printing: { reached: 2, text: "We are printing it now." },
  ready: { reached: 3, text: "It is printed and ready to go." },
  on_the_way: { reached: 3, text: "It is on the way to you." },
  delivered: { reached: 4, text: "It was delivered." },
  cancelled: { reached: 0, text: "This order was cancelled." },
};

export function OrderSteps({ order }: { order: CustomerOrder }) {
  const { reached, text } = progress[order.status];
  const readyDays = useShop()?.readyDays;
  const language = useLanguage();
  const t = useT();
  if (reached === 0) {
    return <p className="font-semibold text-error">{t(text)}</p>;
  }

  // Older orders have no day for some steps.
  const steps = [
    ["Placed", order.createdAt],
    ["Printing", order.printingAt],
    ["Ready", order.readyAt],
    ["Delivered", order.deliveredAt],
  ] as const;
  const expectedAt = new Date(
    new Date(order.createdAt).getTime() + (readyDays ?? 0) * dayMs,
  );
  const isExpected = readyDays && reached < 4 && expectedAt > new Date();

  return (
    <div className="space-y-2">
      <ol className="grid grid-cols-4 gap-1.5">
        {steps.map(([step, date], index) => (
          <li
            key={step}
            aria-current={index === reached - 1 ? "step" : undefined}
            className={`border-t-4 pt-1.5 text-sm font-bold ${index < reached ? "border-gold" : "border-line text-muted"}`}
          >
            {t(step)}
            {date && index < reached && (
              <span className="block font-normal text-muted">
                {formatDay(date, language)}
              </span>
            )}
          </li>
        ))}
      </ol>
      <p>
        {t(text)}{" "}
        {isExpected && (
          <b>
            {t("We expect to bring it by {day}.", {
              day: formatDay(expectedAt, language),
            })}
          </b>
        )}
      </p>
    </div>
  );
}
