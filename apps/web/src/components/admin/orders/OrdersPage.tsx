import { useSuspenseQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { useState } from "react";
import { adminOrdersQuery } from "../../../lib/adminOrders";
import { AdminHeading } from "../AdminHeading";
import { isOrderFound } from "./isOrderFound";
import { OrderFilter } from "./OrderFilter";
import { OrderRow } from "./OrderRow";
import { TelegramTest } from "./TelegramTest";

const route = getRouteApi("/admin/orders");

export function OrdersPage() {
  const { status, open } = route.useSearch();
  const navigate = route.useNavigate();
  const [searchText, setSearchText] = useState("");
  const { data: orders } = useSuspenseQuery(adminOrdersQuery);

  // The open order stays in the list when its status changes, so the owner can
  // still fix a wrong click.
  const shownOrders = orders.filter(
    (order) =>
      order.orderNumber === open ||
      ((!status || order.status === status) && isOrderFound(order, searchText)),
  );

  function search(text: string) {
    setSearchText(text);
    if (open) navigate({ search: { status }, replace: true });
  }

  if (orders.length === 0) {
    return (
      <>
        <AdminHeading>Orders</AdminHeading>
        <p className="text-muted">
          No orders yet. Orders that customers send will show here.
        </p>
        <TelegramTest />
      </>
    );
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <AdminHeading>Orders</AdminHeading>
        <input
          type="search"
          aria-label="Search orders"
          placeholder="Order, name, phone or area"
          value={searchText}
          onChange={(event) => search(event.target.value)}
          className="min-h-12.5 w-full rounded-md border-[1.5px] border-field bg-ink px-3.5 py-2.5 sm:w-80"
        />
      </div>

      <OrderFilter orders={orders} chosen={status} />

      {shownOrders.length === 0 && (
        <p className="text-muted">
          No orders match. Try another search, or pick All.
        </p>
      )}
      <ul className="border-t border-line">
        {shownOrders.map((order) => (
          <OrderRow
            key={order.id}
            order={order}
            isOpen={order.orderNumber === open}
          />
        ))}
      </ul>
      <TelegramTest />
    </>
  );
}
