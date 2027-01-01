import { createFileRoute } from "@tanstack/react-router";
import { MyOrdersPage } from "../../components/account/MyOrdersPage";
import { accountOrdersQuery } from "../../lib/account";
import { useT } from "../../lib/language";
import { pageTitle } from "../../lib/pageTitle";

export const Route = createFileRoute("/account/")({
  head: () => pageTitle("My orders"),
  // Always fresh, because the owner can change an order at any time
  loader: ({ context }) =>
    context.queryClient.fetchQuery({ ...accountOrdersQuery, staleTime: 0 }),
  pendingComponent: LoadingOrders,
  component: MyOrdersPage,
});

function LoadingOrders() {
  const t = useT();
  return (
    <main role="status" className="page-width py-16">
      {t("Loading your orders…")}
    </main>
  );
}
