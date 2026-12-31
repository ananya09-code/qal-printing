import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { type FormEvent, useState } from "react";
import { accountQuery, signIn } from "../../lib/account";
import { forgetDetails } from "../../lib/savedDetails";
import { buttonStyles } from "../buttonStyles";
import { PhoneField } from "../PhoneField";

export function SignInForm() {
  const [phone, setPhone] = useState("");
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const signInMutation = useMutation({
    mutationFn: () => signIn(phone),
    onSuccess: (account) => {
      // They may belong to the last person who used this browser.
      forgetDetails();
      queryClient.setQueryData(accountQuery.queryKey, account);
      return navigate({ to: "/account" });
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
    </form>
  );
}
