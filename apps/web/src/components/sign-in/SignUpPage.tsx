import { Link, useNavigate } from "@tanstack/react-router";
import { SignInLayout } from "./SignInLayout";
import { SignUpForm } from "./SignUpForm";

export function SignUpPage() {
  const navigate = useNavigate();

  return (
    <SignInLayout title="Sign up">
      <p className="text-muted">
        You only do this once. Orders you already sent with your phone number
        will be in your account.
      </p>
      <SignUpForm
        buttonText="Sign up"
        onDone={() => navigate({ to: "/account" })}
      />
      <p>
        Have an account?{" "}
        <Link to="/sign-in" className="font-bold underline hover:text-gold">
          Sign in
        </Link>
      </p>
    </SignInLayout>
  );
}
