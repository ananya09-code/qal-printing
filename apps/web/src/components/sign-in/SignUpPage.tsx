import { Link } from "@tanstack/react-router";
import { useT } from "../../lib/language";
import { SignInLayout } from "./SignInLayout";
import { SignUpForm } from "./SignUpForm";
import { useAfterSignIn } from "./useAfterSignIn";

export function SignUpPage() {
  const goOn = useAfterSignIn();
  const t = useT();

  return (
    <SignInLayout title={t("Sign up")}>
      <p className="text-muted">
        {t(
          "You only do this once. Orders you already sent with your phone number will be in your account.",
        )}
      </p>
      <SignUpForm buttonText={t("Sign up")} onDone={goOn} />
      <p>
        {t("Have an account?")}{" "}
        <Link to="/sign-in" className="font-bold underline hover:text-gold">
          {t("Sign in")}
        </Link>
      </p>
    </SignInLayout>
  );
}
