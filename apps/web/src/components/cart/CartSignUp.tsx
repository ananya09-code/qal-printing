import { useState } from "react";
import { SignInForm } from "../sign-in/SignInForm";
import { SignUpForm } from "../sign-in/SignUpForm";

// Takes the place of the order form until the customer is signed in. The cart
// stays on the page, and the order form shows as soon as they are.
export function CartSignUp() {
  const [isNew, setIsNew] = useState(true);

  return (
    <section className="space-y-5">
      <h2 className="text-2xl font-black font-stretch-expanded uppercase">
        {isNew ? "Sign up to order" : "Sign in to order"}
      </h2>
      <p>
        {isNew ? "Have an account?" : "New here?"}{" "}
        <button
          type="button"
          onClick={() => setIsNew(!isNew)}
          className="min-h-11 font-bold underline hover:text-gold"
        >
          {isNew ? "Sign in" : "Sign up"}
        </button>
      </p>
      {isNew ? <SignUpForm buttonText="Sign up and continue" /> : <SignInForm />}
    </section>
  );
}
