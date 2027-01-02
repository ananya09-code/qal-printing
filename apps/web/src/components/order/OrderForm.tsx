import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import { type Account, accountQuery, formatPhone } from "../../lib/account";
import { useT, useErrorText } from "../../lib/language";
import type { SendProgress } from "../../lib/orders";
import { DetailsCard } from "../account/DetailsCard";
import { buttonStyles } from "../buttonStyles";
import { CartTotal } from "../cart/CartTotal";
import { ErrorText } from "../ErrorText";
import { NextSteps } from "../pay/NextSteps";
import { TermsNote } from "../privacy/TermsNote";
import { ProgressBar } from "../ProgressBar";
import { ReadyTime } from "../ReadyTime";
import { Spinner } from "../Spinner";
import { TextAreaField } from "../TextField";

type OrderFormProps = {
  account: Account;
  // Why this can't be ordered yet, if there is a reason
  problem: string | null;
  totalEtb: number;
  // Sends the order and returns its id. The name and address come from the
  // account, so only the note is new.
  send: (
    note: string,
    onProgress: (progress: SendProgress) => void,
  ) => Promise<string>;
  onSent: (orderId: string) => void;
};

export function OrderForm(props: OrderFormProps) {
  const errorText = useErrorText();
  const { account, totalEtb, send, onSent } = props;
  const [note, setNote] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  // Only for orders with the customer's own pictures
  const [progress, setProgress] = useState<SendProgress | null>(null);
  const queryClient = useQueryClient();
  const t = useT();
  const problem = isEditing ? t("Save your details first.") : props.problem;

  const sendMutation = useMutation({
    mutationFn: () => send(note, setProgress),
    onMutate: () => setProgress(null),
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
        {t("Order it")}
      </h2>
      <DetailsCard
        account={account}
        isEditing={isEditing}
        onEditingChange={setIsEditing}
      />
      <form onSubmit={handleSubmit} className="space-y-5">
        <TextAreaField
          label={t("Anything we should know? (optional)")}
          placeholder={t("Such as: call after 5, or print it a little higher")}
          rows={2}
          maxLength={1000}
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />

        <CartTotal shirtsEtb={totalEtb} subCity={account.subCity} />
        <ReadyTime className="font-semibold" />
        <NextSteps />
        <p>
          {t("We will call you on")}{" "}
          <b className="whitespace-nowrap">{formatPhone(account.phone)}</b>.
        </p>

        {problem && <p className="font-semibold">{problem}</p>}
        {sendMutation.isPending && progress && (
          <ProgressBar
            text={
              progress.part < 1
                ? t("Sending picture {picture} of {count}", {
                    picture: progress.picture,
                    count: progress.pictureCount,
                  })
                : t("Almost done")
            }
            part={progress.part}
          />
        )}
        {sendMutation.isError && (
          <ErrorText>{errorText(sendMutation.error)}</ErrorText>
        )}
        <button
          type="submit"
          disabled={problem !== null || sendMutation.isPending}
          className={`${buttonStyles.gold} min-h-13 w-full px-6 text-lg disabled:opacity-45`}
        >
          {sendMutation.isPending && <Spinner />}
          {t(sendMutation.isPending ? "Sending your order…" : "Send my order")}
        </button>
        <TermsNote text="When you send your order, you agree to our terms." />
      </form>
    </div>
  );
}
