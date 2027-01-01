import { useT } from "../lib/language";
import { useShop } from "../lib/shop";

// "It comes to your door in 3 days." Shows nothing until the owner has filled in the days.
export function ReadyTime({ className = "" }: { className?: string }) {
  const t = useT();
  const days = useShop()?.readyDays;
  if (!days) return null;

  return (
    <p className={className}>
      {days === 1
        ? t("It comes to your door in 1 day.")
        : t("It comes to your door in {days} days.", { days })}
    </p>
  );
}
