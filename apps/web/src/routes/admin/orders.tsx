import { createFileRoute } from "@tanstack/react-router";
import { OrdersPage } from "../../components/admin/orders/OrdersPage";
import { LoadingAdmin } from "../../components/loading/LoadingAdmin";
import {
  adminOrdersQuery,
  type OrderFilterName,
  orderFilters,
} from "../../lib/adminOrders";

// The address keeps the filter and the open order, such as
// ?status=printing&open=1003, so Back and refresh work.
type OrdersSearch = {
  status?: OrderFilterName;
  open?: number;
  // What is in the search box
  find?: string;
};
import { pageTitle } from "../../lib/pageTitle";

export const Route = createFileRoute("/admin/orders")({
  head: () => pageTitle("Orders"),
  validateSearch: (search): OrdersSearch => ({
    status: orderFilters.find((status) => status === search.status),
    open: Number(search.open) || undefined,
    find: search.find ? String(search.find) : undefined,
  }),
  loader: ({ context }) => context.queryClient.fetchQuery(adminOrdersQuery),
  pendingComponent: LoadingAdmin,
  component: OrdersPage,
});
