import { createFileRoute } from "@tanstack/react-router";
import { TodayPage } from "../../components/admin/today/TodayPage";
import { adminOrdersQuery } from "../../lib/adminOrders";

// The first page after signing in
export const Route = createFileRoute("/admin/")({
  loader: ({ context }) => context.queryClient.fetchQuery(adminOrdersQuery),
  component: TodayPage,
});
