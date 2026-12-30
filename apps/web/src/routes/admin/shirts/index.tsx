import { createFileRoute } from "@tanstack/react-router";
import { ShirtsPage } from "../../../components/admin/shirts/list/ShirtsPage";
import { adminShirtsQuery } from "../../../lib/adminShirts";

export const Route = createFileRoute("/admin/shirts/")({
  loader: ({ context }) => context.queryClient.fetchQuery(adminShirtsQuery),
  component: ShirtsPage,
});
