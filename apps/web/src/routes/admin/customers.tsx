import { createFileRoute } from "@tanstack/react-router";
import { CustomersPage } from "../../components/admin/customers/CustomersPage";
import { LoadingAdmin } from "../../components/loading/LoadingAdmin";
import {
  adminCustomersQuery,
  customerAgesQuery,
} from "../../lib/adminCustomers";
import { pageTitle } from "../../lib/pageTitle";

export const Route = createFileRoute("/admin/customers")({
  head: () => pageTitle("Customers"),
  loader: ({ context: { queryClient } }) =>
    Promise.all([
      queryClient.fetchQuery(adminCustomersQuery),
      queryClient.fetchQuery(customerAgesQuery),
    ]),
  pendingComponent: LoadingAdmin,
  component: CustomersPage,
});
