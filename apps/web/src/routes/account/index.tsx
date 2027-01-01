import { createFileRoute } from "@tanstack/react-router";
import { MyOrdersPage } from "../../components/account/MyOrdersPage";
import { LoadingOrders } from "../../components/loading/LoadingOrders";
import { accountOrdersQuery } from "../../lib/account";
import { pageTitle } from "../../lib/pageTitle";

export const Route = createFileRoute("/account/")({
  head: () => pageTitle("My orders"),
  // Always fresh, because the owner can change an order at any time
  loader: ({ context }) =>
    context.queryClient.fetchQuery({ ...accountOrdersQuery, staleTime: 0 }),
  pendingComponent: LoadingOrders,
  component: MyOrdersPage,
});
