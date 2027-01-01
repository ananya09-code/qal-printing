import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { accountQuery } from "../../lib/account";
import { useT } from "../../lib/language";
import { SignOutButton } from "../account/SignOutButton";

type AccountLinksProps = { className: string; onClick: () => void };

// The same links for the dropdown on computers and the menu on phones.
export function AccountLinks({ className, onClick }: AccountLinksProps) {
  const { data: account } = useQuery(accountQuery);
  const t = useT();
  const link = { className, onClick };

  if (!account) {
    return (
      <>
        <Link to="/sign-in" {...link}>
          {t("Sign in")}
        </Link>
        <Link to="/sign-up" {...link}>
          {t("Sign up")}
        </Link>
      </>
    );
  }
  return (
    <>
      <Link to="/account" {...link}>
        {t("My orders")}
      </Link>
      <Link to="/account/details" {...link}>
        {t("My details")}
      </Link>
      <SignOutButton
        className={`${className} w-full text-left`}
        onSignedOut={onClick}
      />
    </>
  );
}
