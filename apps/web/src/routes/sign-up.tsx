import { createFileRoute, redirect } from "@tanstack/react-router";
import { SignUpPage } from "../components/sign-in/SignUpPage";
import { accountQuery } from "../lib/account";

// For customers. The owner's account is made with pnpm db:create-admin.
export const Route = createFileRoute("/sign-up")({
  beforeLoad: async ({ context }) => {
    const account = await context.queryClient.fetchQuery(accountQuery);
    if (account) throw redirect({ to: "/account" });
  },
  component: SignUpPage,
});
