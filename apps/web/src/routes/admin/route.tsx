import { createFileRoute, redirect } from "@tanstack/react-router";
import { AdminLayout } from "../../components/admin/layout/AdminLayout";
import { LoadingAdmin } from "../../components/loading/LoadingAdmin";
import { adminQuery } from "../../lib/admin";

// Runs before every page under /admin. The API checks again on each request.
export const Route = createFileRoute("/admin")({
  beforeLoad: async ({ context, location }) => {
    const admin = await context.queryClient.fetchQuery(adminQuery);
    if (!admin) {
      throw redirect({
        to: "/admin-sign-in",
        search: { back: location.href },
      });
    }
  },
  pendingComponent: LoadingAdminSite,
  component: AdminLayout,
});

// While we check who is signed in, before the menu is there
function LoadingAdminSite() {
  return (
    <main className="mx-auto max-w-290 px-5 pt-9 md:px-11">
      <LoadingAdmin />
    </main>
  );
}
