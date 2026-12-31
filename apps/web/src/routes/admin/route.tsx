import { createFileRoute, redirect } from "@tanstack/react-router";
import { AdminLayout } from "../../components/admin/layout/AdminLayout";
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
  component: AdminLayout,
});
