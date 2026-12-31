import { Link, useNavigate } from "@tanstack/react-router";
import { SignInForm } from "./SignInForm";
import { SignInLayout } from "./SignInLayout";

export function SignInPage() {
  const navigate = useNavigate();

  return (
    <SignInLayout title="Sign in">
      <SignInForm onDone={() => navigate({ to: "/account" })} />
      <p>
        New here?{" "}
        <Link to="/sign-up" className="font-bold underline hover:text-gold">
          Sign up
        </Link>
      </p>
    </SignInLayout>
  );
}
