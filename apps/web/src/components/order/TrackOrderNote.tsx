import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { accountQuery } from "../../lib/account";
import { buttonStyles } from "../buttonStyles";

// Shown after an order is sent. Guests can sign in, and the order is there.
export function TrackOrderNote() {
  const { data: account } = useQuery(accountQuery);

  return (
    <section className="max-w-140 space-y-3 border-t border-line pt-6">
      <h2 className="text-xl font-extrabold">Track your order</h2>
      <p className="text-muted">
        {account
          ? "See how your order is going in your account."
          : "Sign in with the phone number you ordered with to see how it is going. You don't need a password."}
      </p>
      <Link
        to={account ? "/account" : "/sign-in"}
        className={`${buttonStyles.outline} min-h-12.5 px-5.5`}
      >
        {account ? "My account" : "Sign in to track it"}
      </Link>
    </section>
  );
}
