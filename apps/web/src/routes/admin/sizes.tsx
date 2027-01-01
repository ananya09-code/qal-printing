import { createFileRoute } from "@tanstack/react-router";
import { SizesPage } from "../../components/admin/sizes/SizesPage";
import { adminPrintAreasQuery } from "../../lib/adminPrintAreas";
import { pageTitle } from "../../lib/pageTitle";

export const Route = createFileRoute("/admin/sizes")({
  head: () => pageTitle("Print sizes"),
  loader: ({ context }) => context.queryClient.fetchQuery(adminPrintAreasQuery),
  component: SizesPage,
});
