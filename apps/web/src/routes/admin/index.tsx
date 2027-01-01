import { createFileRoute } from "@tanstack/react-router";
import { TodayPage } from "../../components/admin/today/TodayPage";
import { adminOrdersQuery } from "../../lib/adminOrders";
import { pageTitle } from "../../lib/pageTitle";

// The first page after signing inimport { pageTitle } from "../../lib/pageTitle";

export const Route = createFileRoute("/admin/")({
  head: () => pageTitle("Today"),
  loader: ({ context }) => context.queryClient.fetchQuery(adminOrdersQuery),
  component: TodayPage,
});
