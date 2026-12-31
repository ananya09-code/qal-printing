import { useMutation } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import { resetPassword } from "../../../lib/adminCustomers";
import { buttonStyles } from "../../buttonStyles";
import { PhoneField } from "../../PhoneField";

export function ResetPasswordForm() {
  const [phone, setPhone] = useState("");
  const resetMutation = useMutation({ mutationFn: resetPassword });

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const isSure = window.confirm(
      `Reset the password for ${phone}? This also erases the saved name and address. The orders stay.`,
    );
    if (isSure) resetMutation.mutate(phone);
  }

  return (
    <section className="max-w-160 space-y-4 border-t border-line pt-6.5">
      <h2 className="text-xl font-extrabold">Customer forgot a password?</h2>
      <p className="text-muted">
        First call them back on the phone number of the account, so you know it
        is them. Then reset it here, and ask them to sign up again with the same
        number. Their orders will still be there.
      </p>
      <form onSubmit={handleSubmit} className="max-w-90 space-y-4">
        <PhoneField
          label="Customer's phone number"
          autoComplete="off"
          value={phone}
          onChange={(event) => {
            setPhone(event.target.value);
            resetMutation.reset();
          }}
        />
        <button
          type="submit"
          disabled={resetMutation.isPending}
          className={`${buttonStyles.outline} min-h-12 px-5`}
        >
          {resetMutation.isPending ? "Resetting…" : "Reset password"}
        </button>
        {resetMutation.isError && (
          <p role="alert" className="text-[15px] font-semibold text-error">
            {resetMutation.error.message}
          </p>
        )}
        {resetMutation.isSuccess && (
          <p role="status" className="font-semibold">
            Done. Ask them to sign up again now.
          </p>
        )}
      </form>
    </section>
  );
}
