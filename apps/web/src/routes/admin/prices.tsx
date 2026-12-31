import { createFileRoute } from "@tanstack/react-router";
import { PricesPage } from "../../components/admin/prices/PricesPage";
import { adminPricesQuery } from "../../lib/adminPrices";
import { adminShirtsQuery } from "../../lib/adminShirts";

export const Route = createFileRoute("/admin/prices")({
  loader: ({ context: { queryClient } }) =>
    Promise.all([
      queryClient.fetchQuery(adminPricesQuery),
      queryClient.fetchQuery(adminShirtsQuery),
    ]),
  component: PricesPage,
});
