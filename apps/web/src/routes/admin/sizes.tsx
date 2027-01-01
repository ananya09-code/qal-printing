import { createFileRoute } from "@tanstack/react-router";
import { SizesPage } from "../../components/admin/sizes/SizesPage";
import { LoadingAdmin } from "../../components/loading/LoadingAdmin";
import { adminPrintAreasQuery } from "../../lib/adminPrintAreas";
import { pageTitle } from "../../lib/pageTitle";

export const Route = createFileRoute("/admin/sizes")({
  head: () => pageTitle("Print sizes"),
  loader: ({ context }) => context.queryClient.fetchQuery(adminPrintAreasQuery),
  pendingComponent: LoadingAdmin,
  component: SizesPage,
});
