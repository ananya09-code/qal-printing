import { useSuspenseQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";
import { Package, SearchX } from "lucide-react";
import { adminOrdersQuery, isUnpaid } from "../../../lib/adminOrders";
import { AdminEmpty, ShowAllButton } from "../AdminEmpty";
import { AdminHeading } from "../AdminHeading";
import { isOrderFound } from "./isOrderFound";
import { OrderFilter } from "./OrderFilter";
import { OrderRow } from "./OrderRow";
import { LastChange } from "./LastChange";
import { useOrderChange } from "./useOrderChange";

const route = getRouteApi("/admin/orders");

export function OrdersPage() {
  const { status, open, find = "" } = route.useSearch();
  const navigate = route.useNavigate();
  const change = useOrderChange();
  const { data: orders } = useSuspenseQuery(adminOrdersQuery);

  // The open order stays in the list when its status changes, so the owner can
  // still fix a wrong click.
  const shownOrders = orders.filter(
    (order) =>
      order.orderNumber === open ||
      ((!status ||
        (status === "unpaid" ? isUnpaid(order) : order.status === status)) &&
        isOrderFound(order, find)),
  );

  // In the address, so the Customers page can open someone's orders.
  const search = (text: string) =>
    navigate({
      search: { status, find: text || undefined },
      replace: true,
      resetScroll: false,
    });

  if (orders.length === 0) {
    return (
      <>
        <AdminHeading>Orders</AdminHeading>
        <AdminEmpty icon={Package} title="No orders yet">
          Orders that customers send will show here.
        </AdminEmpty>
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
          value={find}
          onChange={(event) => search(event.target.value)}
          className="min-h-12.5 w-full rounded-md border-[1.5px] border-field bg-ink px-3.5 py-2.5 sm:w-80"
        />
      </div>

      <OrderFilter orders={orders} chosen={status} />

      {shownOrders.length === 0 && (
        <AdminEmpty
          icon={SearchX}
          title={find ? `No order matches "${find}"` : "No orders here now"}
          actions={
            <ShowAllButton
              onClick={() => navigate({ search: {}, resetScroll: false })}
            />
          }
        />
      )}
      <ul className="border-t border-line">
        {shownOrders.map((order) => (
          <OrderRow
            key={order.id}
            order={order}
            isOpen={order.orderNumber === open}
            change={change}
          />
        ))}
      </ul>
      <LastChange change={change} />
    </>
  );
}
