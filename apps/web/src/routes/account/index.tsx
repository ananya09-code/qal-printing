import { createFileRoute } from "@tanstack/react-router";
import { MyOrdersPage } from "../../components/account/MyOrdersPage";
import { accountOrdersQuery } from "../../lib/account";

export const Route = createFileRoute("/account/")({
  // Always fresh, because the owner can change an order at any time
  loader: ({ context }) =>
    context.queryClient.fetchQuery({ ...accountOrdersQuery, staleTime: 0 }),
  pendingComponent: () => (
    <main role="status" className="page-width py-16">
      Loading your orders…
    </main>
  ),
  component: MyOrdersPage,
});
