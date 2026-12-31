import { createFileRoute } from "@tanstack/react-router";
import { CustomersPage } from "../../components/admin/customers/CustomersPage";
import { customerAgesQuery } from "../../lib/adminCustomers";

export const Route = createFileRoute("/admin/customers")({
  loader: ({ context }) => context.queryClient.fetchQuery(customerAgesQuery),
  component: CustomersPage,
});
