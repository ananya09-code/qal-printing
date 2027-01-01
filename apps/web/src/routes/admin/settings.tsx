import { createFileRoute } from "@tanstack/react-router";
import { SettingsPage } from "../../components/admin/settings/SettingsPage";
import { LoadingAdmin } from "../../components/loading/LoadingAdmin";
import { adminShopQuery } from "../../lib/adminShop";
import { pageTitle } from "../../lib/pageTitle";

export const Route = createFileRoute("/admin/settings")({
  head: () => pageTitle("Settings"),
  loader: ({ context }) => context.queryClient.fetchQuery(adminShopQuery),
  pendingComponent: LoadingAdmin,
  component: SettingsPage,
});
