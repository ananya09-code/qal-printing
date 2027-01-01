import { createFileRoute } from "@tanstack/react-router";
import { SalesPage } from "../../components/admin/sales/SalesPage";
import { LoadingAdmin } from "../../components/loading/LoadingAdmin";
import {
  adminSalesQuery,
  type SalesPeriod,
  salesPeriods,
} from "../../lib/adminSales";

// The address keeps the choice, such as ?by=month, so Back and refresh work.
type SalesSearch = { by?: SalesPeriod };
import { pageTitle } from "../../lib/pageTitle";

export const Route = createFileRoute("/admin/sales")({
  head: () => pageTitle("Sales"),
  validateSearch: (search): SalesSearch => ({
    by: salesPeriods.find((period) => period === search.by),
  }),
  loaderDeps: ({ search }) => ({ by: search.by ?? "day" }),
  loader: ({ context, deps }) =>
    context.queryClient.fetchQuery(adminSalesQuery(deps.by)),
  pendingComponent: LoadingAdmin,
  component: SalesPage,
});
