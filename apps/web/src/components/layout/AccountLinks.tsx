import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { accountQuery } from "../../lib/account";
import { SignOutButton } from "../account/SignOutButton";

type AccountLinksProps = { className: string; onClick: () => void };

// The same links for the dropdown on computers and the menu on phones.
export function AccountLinks({ className, onClick }: AccountLinksProps) {
  const { data: account } = useQuery(accountQuery);
  const link = { className, onClick };

  if (!account) {
    return (
      <>
        <Link to="/sign-in" {...link}>
          Sign in
        </Link>
        <Link to="/sign-up" {...link}>
          Sign up
        </Link>
      </>
    );
  }
  return (
    <>
      <Link to="/account" {...link}>
        My orders
      </Link>
      <Link to="/account/details" {...link}>
        My details
      </Link>
      <SignOutButton
        className={`${className} w-full text-left`}
        onSignedOut={onClick}
      />
    </>
  );
}
