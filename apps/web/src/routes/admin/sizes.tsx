import { createFileRoute } from "@tanstack/react-router";
import { SizesPage } from "../../components/admin/sizes/SizesPage";
import { adminPrintAreasQuery } from "../../lib/adminPrintAreas";

export const Route = createFileRoute("/admin/sizes")({
  loader: ({ context }) => context.queryClient.fetchQuery(adminPrintAreasQuery),
  component: SizesPage,
});
