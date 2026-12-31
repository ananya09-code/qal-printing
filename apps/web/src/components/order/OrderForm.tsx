import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import { type Account, accountQuery } from "../../lib/account";
import { formatPrice } from "../../lib/formatPrice";
import { DetailsCard } from "../account/DetailsCard";
import { buttonStyles } from "../buttonStyles";
import { TextField } from "../TextField";

type OrderFormProps = {
  account: Account;
  // Why this can't be ordered yet, if there is a reason
  problem: string | null;
  totalEtb: number;
  // What the button says while the order is on its way
  sendingText: string;
  // Sends the order and returns its id. The name and address come from the
  // account, so only the note is new.
  send: (note: string) => Promise<string>;
  onSent: (orderId: string) => void;
};

export function OrderForm(props: OrderFormProps) {
  const { account, totalEtb, sendingText, send, onSent } = props;
  const [note, setNote] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const queryClient = useQueryClient();
  const problem = isEditing ? "Save your details first." : props.problem;

  const sendMutation = useMutation({
    mutationFn: () => send(note),
    onSuccess: onSent,
    // Their sign-in may have ended. Then the cart asks them to sign in again.
    onError: () => queryClient.invalidateQueries(accountQuery),
  });

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    sendMutation.mutate();
  }

  return (
    <div className="space-y-5">
      <h2 className="text-2xl font-black font-stretch-expanded uppercase">
        Order it
      </h2>
      <DetailsCard
        account={account}
        isEditing={isEditing}
        onEditingChange={setIsEditing}
      />
      <form onSubmit={handleSubmit} className="space-y-5">
        <TextField
          label="Note for the printer (optional)"
          maxLength={1000}
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />

        <p className="flex justify-between border-t border-line pt-4 text-xl font-extrabold">
          <span>Total</span>
          <span>{formatPrice(totalEtb)}</span>
        </p>
        <p className="text-sm text-muted">
          You pay after you send the order. We call you to confirm it and the
          delivery price.
        </p>

        {problem && <p className="font-semibold">{problem}</p>}
        {sendMutation.isError && (
          <p role="alert" className="text-[15px] font-semibold text-error">
            {sendMutation.error.message}
          </p>
        )}
        <button
          type="submit"
          disabled={problem !== null || sendMutation.isPending}
          className={`${buttonStyles.gold} min-h-13 w-full px-6 text-lg disabled:opacity-45`}
        >
          {sendMutation.isPending ? sendingText : "Send my order"}
        </button>
      </form>
    </div>
  );
}
