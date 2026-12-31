import { getRouteApi } from "@tanstack/react-router";
import {
  type AdminOrder,
  type OrderStatus,
  orderStatuses,
} from "../../../lib/adminOrders";

const route = getRouteApi("/admin/orders");

type OrderFilterProps = { orders: AdminOrder[]; chosen?: OrderStatus };

export function OrderFilter({ orders, chosen }: OrderFilterProps) {
  const navigate = route.useNavigate();
  const choices = [
    { status: undefined, label: "all", count: orders.length },
    ...orderStatuses.map((status) => ({
      status,
      label: status,
      count: orders.filter((order) => order.status === status).length,
    })),
  ];

  return (
    <fieldset className="flex flex-wrap gap-2">
      <legend className="sr-only">Filter by status</legend>
      {choices.map(({ status, label, count }) => (
        <button
          key={label}
          type="button"
          aria-pressed={status === chosen}
          onClick={() => navigate({ search: { status }, resetScroll: false })}
          className="flex min-h-11.5 items-center gap-2 rounded-md border-[1.5px] border-field px-3.5 font-bold capitalize aria-pressed:border-paper aria-pressed:bg-paper aria-pressed:text-ink"
        >
          {label} <span className="font-medium">{count}</span>
        </button>
      ))}
    </fieldset>
  );
}
