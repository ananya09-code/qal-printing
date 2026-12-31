import { createFileRoute } from "@tanstack/react-router";
import { OrdersPage } from "../../components/admin/orders/OrdersPage";
import { adminOrdersQuery } from "../../lib/adminOrders";

export const Route = createFileRoute("/admin/orders")({
  loader: ({ context }) => context.queryClient.fetchQuery(adminOrdersQuery),
  component: OrdersPage,
});
