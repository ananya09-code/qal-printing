import { createFileRoute } from "@tanstack/react-router";
import { ShirtFormPage } from "../../../components/admin/shirts/form/ShirtFormPage";

export const Route = createFileRoute("/admin/shirts/new")({
  component: () => <ShirtFormPage />,
});
