import { Link } from "@tanstack/react-router";
import { CircleCheck } from "lucide-react";
import type { ReactNode } from "react";
import type { AdminOrder, OrderStatus } from "../../../lib/adminOrders";
import { useT } from "../../../lib/language";

const mostShown = 5;

type TodayListProps = {
  title: string;
  status: OrderStatus;
  // What it says when there is nothing to do
  emptyText: string;
  // Oldest first
  orders: AdminOrder[];
  children: (order: AdminOrder) => ReactNode;
};

// The oldest orders with one status, and a link to the rest
export function TodayList(props: TodayListProps) {
  const t = useT();
  const { title, status, emptyText, children } = props;
  const orders = props.orders.filter((order) => order.status === status);

  return (
    <section>
      <h2 className="pb-3 text-xl font-extrabold">{title}</h2>
      {orders.length === 0 ? (
        <p className="flex items-center gap-2.5 border-t border-line pt-4 text-muted">
          <CircleCheck
            aria-hidden="true"
            size={22}
            className="shrink-0 text-gold"
          />
          {emptyText}
        </p>
      ) : (
        <ul className="border-t border-line">
          {orders.slice(0, mostShown).map(children)}
        </ul>
      )}
      {orders.length > mostShown && (
        <Link
          to="/admin/orders"
          search={{ status }}
          className="flex min-h-12 items-center font-bold underline decoration-2 underline-offset-4"
        >
          {t("See all {count}", { count: orders.length })}
        </Link>
      )}
    </section>
  );
}
