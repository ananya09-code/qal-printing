import { createFileRoute, redirect } from "@tanstack/react-router";
import { AccountPage } from "../components/account/AccountPage";
import { accountOrdersQuery, accountQuery } from "../lib/account";

export const Route = createFileRoute("/account")({
  // Asks the API each time, because a sign-in ends after 30 days
  beforeLoad: async ({ context }) => {
    const account = await context.queryClient.fetchQuery({
      ...accountQuery,
      staleTime: 0,
    });
    if (!account) throw redirect({ to: "/sign-in" });
  },
  // Always fresh, because the owner can change an order at any time
  loader: ({ context }) =>
    context.queryClient.fetchQuery({ ...accountOrdersQuery, staleTime: 0 }),
  pendingComponent: () => (
    <main role="status" className="page-width py-16">
      Loading your orders…
    </main>
  ),
  component: AccountPage,
});
