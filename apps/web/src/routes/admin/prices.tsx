import { createFileRoute } from "@tanstack/react-router";
import { PricesPage } from "../../components/admin/prices/PricesPage";
import { LoadingAdmin } from "../../components/loading/LoadingAdmin";
import { adminPricesQuery } from "../../lib/adminPrices";
import { adminShirtsQuery } from "../../lib/adminShirts";
import { adminShopQuery } from "../../lib/adminShop";
import { pageTitle } from "../../lib/pageTitle";

export const Route = createFileRoute("/admin/prices")({
  head: () => pageTitle("Prices"),
  loader: ({ context: { queryClient } }) =>
    Promise.all([
      queryClient.fetchQuery(adminPricesQuery),
      queryClient.fetchQuery(adminShirtsQuery),
      queryClient.fetchQuery(adminShopQuery),
    ]),
  pendingComponent: LoadingAdmin,
  component: PricesPage,
});
