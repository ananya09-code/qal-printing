import { createFileRoute } from "@tanstack/react-router";
import { ShirtsPage } from "../../../components/admin/shirts/list/ShirtsPage";
import { adminShirtsQuery } from "../../../lib/adminShirts";
import { pageTitle } from "../../../lib/pageTitle";

export const Route = createFileRoute("/admin/shirts/")({
  head: () => pageTitle("Shirts"),
  loader: ({ context }) => context.queryClient.fetchQuery(adminShirtsQuery),
  component: ShirtsPage,
});
