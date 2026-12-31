import { useSuspenseQuery } from "@tanstack/react-query";
import { adminOrdersQuery } from "../../../lib/adminOrders";
import { AdminHeading } from "../AdminHeading";
import { OrderCard } from "./OrderCard";

export function OrdersPage() {
  const { data: orders } = useSuspenseQuery(adminOrdersQuery);

  return (
    <>
      <AdminHeading>Orders</AdminHeading>
      {orders.length === 0 && (
        <p className="text-muted">
          No orders yet. Designs that customers send will show here.
        </p>
      )}
      <ul className="space-y-6.5">
        {orders.map((order) => (
          <OrderCard key={order.id} order={order} />
        ))}
      </ul>
    </>
  );
}
