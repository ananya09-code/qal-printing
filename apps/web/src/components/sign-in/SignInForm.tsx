import { useMutation } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import { signIn } from "../../lib/account";
import { shopContact } from "../../lib/shopContact";
import { buttonStyles } from "../buttonStyles";
import { PasswordField } from "../PasswordField";
import { PhoneField } from "../PhoneField";
import { useSignedIn } from "./useSignedIn";

export function SignInForm({ onDone }: { onDone?: () => void }) {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const setSignedIn = useSignedIn();

  const signInMutation = useMutation({
    mutationFn: () => signIn({ phone, password }),
    onSuccess: (account) => {
      setSignedIn(account);
      onDone?.();
    },
  });

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    signInMutation.mutate();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <PhoneField
        label="Phone number"
        value={phone}
        onChange={(event) => setPhone(event.target.value)}
      />
      <PasswordField
        label="Password"
        autoComplete="current-password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />
      {signInMutation.isError && (
        <p role="alert" className="text-[15px] font-semibold text-error">
          {signInMutation.error.message}
        </p>
      )}
      <button
        type="submit"
        disabled={signInMutation.isPending}
        className={`${buttonStyles.gold} min-h-12.5 w-full`}
      >
        {signInMutation.isPending ? "Signing in…" : "Sign in"}
      </button>
      <p className="text-sm text-muted">
        Forgot your password?{" "}
        {shopContact.phone ? `Call us on ${shopContact.phone}` : "Contact us"},
        and we will help you make a new one.
      </p>
    </form>
  );
}
