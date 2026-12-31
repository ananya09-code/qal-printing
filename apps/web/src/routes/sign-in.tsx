import { createFileRoute, redirect } from "@tanstack/react-router";
import { SignInPage } from "../components/sign-in/SignInPage";
import { accountQuery } from "../lib/account";

// For customers. The owner signs in at /admin-sign-in.
export const Route = createFileRoute("/sign-in")({
  beforeLoad: async ({ context }) => {
    const account = await context.queryClient.fetchQuery(accountQuery);
    if (account) throw redirect({ to: "/account" });
  },
  component: SignInPage,
});
