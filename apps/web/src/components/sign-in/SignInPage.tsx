import { Link } from "@tanstack/react-router";
import { useT } from "../../lib/language";
import { SignInForm } from "./SignInForm";
import { SignInLayout } from "./SignInLayout";
import { useAfterSignIn } from "./useAfterSignIn";

export function SignInPage() {
  const goOn = useAfterSignIn();
  const t = useT();

  return (
    <SignInLayout title={t("Sign in")}>
      <SignInForm onDone={goOn} />
      <p>
        {t("New here?")}{" "}
        <Link to="/sign-up" className="font-bold underline hover:text-gold">
          {t("Sign up")}
        </Link>
      </p>
    </SignInLayout>
  );
}
