import type { AdminOrder } from "../../../lib/adminOrders";

const tagStyle =
  "inline-flex min-h-7 items-center rounded px-2.5 text-sm font-bold whitespace-nowrap capitalize";

// Gold is new, white is being worked on, and gray is finished.
const statusColors: Partial<Record<AdminOrder["status"], string>> = {
  placed: "bg-gold text-ink",
  printing: "bg-paper text-ink",
  ready: "bg-paper text-ink",
};

export function OrderTags({ order }: { order: AdminOrder }) {
  const statusColor = statusColors[order.status] ?? "bg-charcoal text-paper";

  return (
    <span className="flex flex-wrap gap-2 md:justify-end">
      <span
        className={`${tagStyle} inset-ring-[1.5px] ${order.isPaid ? "text-gold-light inset-ring-gold" : "text-muted inset-ring-line"}`}
      >
        {order.isPaid ? "Paid" : "Not paid"}
      </span>
      <span className={`${tagStyle} ${statusColor}`}>
        {order.status.replaceAll("_", " ")}
      </span>
    </span>
  );
}
