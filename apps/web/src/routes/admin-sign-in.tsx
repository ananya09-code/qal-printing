import { createFileRoute } from "@tanstack/react-router";
import { SignInPage } from "../components/admin/sign-in/SignInPage";

// The admin page to open after signing in, such as an order from a Telegram alert
type SignInSearch = { back?: string };
import { pageTitle } from "../lib/pageTitle";

export const Route = createFileRoute("/admin-sign-in")({
  head: () => pageTitle("Owner sign in"),
  validateSearch: ({ back }): SignInSearch => ({
    // Only admin pages, so a link can't send the owner to another website.
    back:
      typeof back === "string" && back.startsWith("/admin/") ? back : undefined,
  }),
  component: SignInPage,
});
