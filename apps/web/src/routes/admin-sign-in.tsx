import { createFileRoute } from "@tanstack/react-router";
import { SignInPage } from "../components/admin/sign-in/SignInPage";

export const Route = createFileRoute("/admin-sign-in")({
  component: SignInPage,
});
