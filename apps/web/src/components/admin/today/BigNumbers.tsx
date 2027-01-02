import { Link } from "@tanstack/react-router";
import type { AdminOrder, OrderStatus } from "../../../lib/adminOrders";
import { useT } from "../../../lib/language";

const numbers: { status: OrderStatus; label: string; colors: string }[] = [
  {
    status: "placed",
    label: "to call and confirm",
    colors: "always-dark bg-gold text-ink hover:bg-gold-light",
  },
  {
    status: "printing",
    label: "to print",
    colors: "bg-paper text-ink hover:bg-paper/85",
  },
  {
    status: "ready",
    label: "to deliver",
    colors: "bg-charcoal hover:bg-ink-light",
  },
];

// Each number opens its orders on the Orders page.
export function BigNumbers({ orders }: { orders: AdminOrder[] }) {
  const t = useT();
  return (
    <div className="grid grid-cols-3">
      {numbers.map(({ status, label, colors }) => (
        <Link
          key={status}
          to="/admin/orders"
          search={{ status }}
          className={`flex flex-col gap-1 px-3.5 py-4 leading-tight font-semibold focus-visible:-outline-offset-4 md:px-6.5 md:py-6 ${colors}`}
        >
          <span className="text-[52px] leading-none font-extrabold font-stretch-expanded md:text-[88px]">
            {orders.filter((order) => order.status === status).length}
          </span>
          {t(label)}
        </Link>
      ))}
    </div>
  );
}
