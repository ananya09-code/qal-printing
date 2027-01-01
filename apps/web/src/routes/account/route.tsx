import { createFileRoute, redirect } from "@tanstack/react-router";
import { LoadingOrders } from "../../components/loading/LoadingOrders";
import { accountQuery } from "../../lib/account";

// Runs before every page under /account. Asks the API each time, because a
// sign-in ends after 30 days.
export const Route = createFileRoute("/account")({
  beforeLoad: async ({ context }) => {
    const account = await context.queryClient.fetchQuery({
      ...accountQuery,
      staleTime: 0,
    });
    if (!account) throw redirect({ to: "/sign-in" });
  },
  pendingComponent: LoadingOrders,
});
