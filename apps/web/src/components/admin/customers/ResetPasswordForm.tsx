import { useMutation } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import { formatTypedPhone } from "../../../lib/account";
import { resetPassword } from "../../../lib/adminCustomers";
import { buttonStyles } from "../../buttonStyles";
import { ErrorText } from "../../ErrorText";
import { PhoneField } from "../../PhoneField";
import { Spinner } from "../../Spinner";
import { useAsk } from "../../useAsk";

export function ResetPasswordForm() {
  const [phone, setPhone] = useState("");
  const { ask, askDialog } = useAsk();
  const resetMutation = useMutation({ mutationFn: resetPassword });

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const isSure = await ask({
      title: `Make a new password for ${formatTypedPhone(phone)}?`,
      text: "The old password stops working. The name, address and orders stay.",
      yes: "Make it",
      no: "Go back",
    });
    if (isSure) resetMutation.mutate(phone);
  }

  return (
    <details className="max-w-160 rounded-md bg-charcoal px-4 md:px-6">
      <summary className="flex min-h-14 cursor-pointer items-center text-lg font-extrabold">
        Customer forgot a password?
      </summary>
      <div className="space-y-4 pb-5">
        <p>
          First call them back on the phone number of the account, so you know
          it is them. Then make a new password here and read it to them.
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
            className={`${buttonStyles.gold} min-h-12 px-5`}
          >
            {resetMutation.isPending && <Spinner />}
            {resetMutation.isPending ? "Making it…" : "Make a new password"}
          </button>
          {resetMutation.isError && (
            <ErrorText>{resetMutation.error.message}</ErrorText>
          )}
        </form>
        {resetMutation.isSuccess && (
          <div role="status" className="space-y-1">
            <p className="text-3xl font-black tabular-nums">
              {resetMutation.data}
            </p>
            <p>
              Read it to them now, because it shows only once. They can change
              it in My details.
            </p>
          </div>
        )}
      </div>
      {askDialog}
    </details>
  );
}
