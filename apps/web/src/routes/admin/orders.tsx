import { createFileRoute } from "@tanstack/react-router";
import { OrdersPage } from "../../components/admin/orders/OrdersPage";
import {
  adminOrdersQuery,
  type OrderStatus,
  orderStatuses,
} from "../../lib/adminOrders";

// The address keeps the filter and the open order, such as
// ?status=printing&open=1003, so Back and refresh work.
type OrdersSearch = { status?: OrderStatus; open?: number };

export const Route = createFileRoute("/admin/orders")({
  validateSearch: (search): OrdersSearch => ({
    status: orderStatuses.find((status) => status === search.status),
    open: Number(search.open) || undefined,
  }),
  loader: ({ context }) => context.queryClient.fetchQuery(adminOrdersQuery),
  component: OrdersPage,
});
