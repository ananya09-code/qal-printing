import { getRouteApi } from "@tanstack/react-router";
import {
  type AdminOrder,
  isUnpaid,
  type OrderFilterName,
  orderStatuses,
} from "../../../lib/adminOrders";
import { useT } from "../../../lib/language";

const route = getRouteApi("/admin/orders");

type OrderFilterProps = { orders: AdminOrder[]; chosen?: OrderFilterName };

export function OrderFilter({ orders, chosen }: OrderFilterProps) {
  const t = useT();
  const navigate = route.useNavigate();
  const choices = [
    { status: undefined, label: "all", count: orders.length },
    ...orderStatuses.map((status) => ({
      status,
      label: status,
      count: orders.filter((order) => order.status === status).length,
    })),
    {
      status: "unpaid" as const,
      label: "not paid",
      count: orders.filter(isUnpaid).length,
    },
  ];

  return (
    <fieldset className="flex flex-wrap gap-2">
      <legend className="sr-only">{t("Filter by status")}</legend>
      {choices.map(({ status, label, count }) => (
        <button
          key={label}
          type="button"
          aria-pressed={status === chosen}
          onClick={() =>
            navigate({
              search: ({ find }) => ({ status, find }),
              resetScroll: false,
            })
          }
          className="flex min-h-11.5 items-center gap-2 rounded-md border-[1.5px] border-field px-3.5 font-bold aria-pressed:border-paper aria-pressed:bg-paper aria-pressed:text-ink"
        >
          <span className="inline-block first-letter:uppercase">
            {t(label)}
          </span>{" "}
          <span className="font-medium">{count}</span>
        </button>
      ))}
    </fieldset>
  );
}
