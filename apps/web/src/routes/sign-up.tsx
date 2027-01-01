import { createFileRoute, redirect } from "@tanstack/react-router";
import { SignUpPage } from "../components/sign-in/SignUpPage";
import { accountQuery } from "../lib/account";
import { pageTitle } from "../lib/pageTitle";

// For customers. The owner's account is made with pnpm db:create-admin.import { pageTitle } from "../lib/pageTitle";

export const Route = createFileRoute("/sign-up")({
  head: () => pageTitle("Sign up"),
  beforeLoad: async ({ context }) => {
    const account = await context.queryClient.fetchQuery(accountQuery);
    if (account) throw redirect({ to: "/account" });
  },
  component: SignUpPage,
});
