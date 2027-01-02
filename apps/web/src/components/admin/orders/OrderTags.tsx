import type { AdminOrder } from "../../../lib/adminOrders";
import { useT } from "../../../lib/language";

const tagStyle =
  "inline-flex min-h-7 items-center rounded px-2.5 text-sm font-bold whitespace-nowrap";

// Gold is new, white is being worked on, and gray is finished.
const statusColors: Partial<Record<AdminOrder["status"], string>> = {
  placed: "always-dark bg-gold text-ink",
  printing: "bg-paper text-ink",
  ready: "bg-paper text-ink",
};

export function PaidTag({ order }: { order: AdminOrder }) {
  const t = useT();
  return (
    <span
      className={`${tagStyle} inset-ring-[1.5px] ${order.isPaid ? "text-gold-light inset-ring-(color:--border-color-gold)" : "text-error inset-ring-error"}`}
    >
      {order.isPaid ? t("Paid") : t("Not paid")}
    </span>
  );
}

// Calling this customer now can wait, because their payment comes first.
export function CheckPaymentTag() {
  const t = useT();
  return (
    <span className={`${tagStyle} bg-error text-ink`}>
      {t("Check payment first")}
    </span>
  );
}

export function OrderTags({ order }: { order: AdminOrder }) {
  const t = useT();
  const statusColor = statusColors[order.status] ?? "bg-charcoal text-paper";

  return (
    <span className="flex flex-wrap gap-2 md:justify-end">
      {(order.isPaid || order.status !== "cancelled") && (
        <PaidTag order={order} />
      )}
      <span className={`${tagStyle} ${statusColor}`}>
        <span className="first-letter:uppercase">
          {t(order.status.replaceAll("_", " "))}
        </span>
      </span>
    </span>
  );
}
