import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import { useT, useErrorText } from "../../lib/language";
import { paymentQuery, sendReceipt } from "../../lib/payments";
import { buttonStyles } from "../buttonStyles";
import { ErrorText } from "../ErrorText";
import { Spinner } from "../Spinner";
import { TextField } from "../TextField";
import { ExampleMessage } from "./ExampleMessage";

export function ReceiptForm({ orderId }: { orderId: string }) {
  const errorText = useErrorText();
  const queryClient = useQueryClient();
  const t = useT();
  const [receipt, setReceipt] = useState("");

  const sendMutation = useMutation({
    mutationFn: () => sendReceipt(orderId, receipt),
    onSuccess: (page) => {
      queryClient.setQueryData(paymentQuery(orderId).queryKey, page);
      setReceipt("");
      // The answer is at the top.
      window.scrollTo(0, 0);
    },
  });

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    sendMutation.mutate();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <TextField
        label={t("Transaction number or receipt link")}
        placeholder="ABV1CD2EF3"
        autoComplete="off"
        autoCapitalize="characters"
        maxLength={2000}
        required
        value={receipt}
        onChange={(event) => setReceipt(event.target.value)}
      />
      <ExampleMessage />
      {sendMutation.isError && (
        <ErrorText>{errorText(sendMutation.error)}</ErrorText>
      )}
      <button
        type="submit"
        disabled={sendMutation.isPending}
        className={`${buttonStyles.gold} min-h-13 w-full px-6 text-lg disabled:opacity-45`}
      >
        {sendMutation.isPending && <Spinner />}
        {t(sendMutation.isPending ? "Checking your payment…" : "I have paid")}
      </button>
    </form>
  );
}
