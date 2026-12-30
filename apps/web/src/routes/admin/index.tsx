import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { AdminHeading } from "../../components/admin/AdminHeading";
import { adminQuery } from "../../lib/admin";

export const Route = createFileRoute("/admin/")({ component: AdminHome });

// The shirts list will take this page's place.
function AdminHome() {
  const { data: admin } = useQuery(adminQuery);

  return (
    <>
      <AdminHeading>Welcome</AdminHeading>
      <p className="text-muted">You are signed in as {admin?.email}.</p>
    </>
  );
}
