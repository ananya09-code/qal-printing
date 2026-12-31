import { useMutation, useQueryClient } from "@tanstack/react-query";
import { type FormEvent, useState } from "react";
import {
  type PaymentPageData,
  paymentQuery,
  sendReceipt,
} from "../../lib/payments";
import { buttonStyles } from "../buttonStyles";
import { TextField } from "../TextField";
import { customerPaymentTexts, refusedPaymentText } from "./customerPaymentTexts";

type ReceiptFormProps = {
  orderId: string;
  payment: PaymentPageData["payment"];
};

export function ReceiptForm({ orderId, payment }: ReceiptFormProps) {
  const queryClient = useQueryClient();
  const [receipt, setReceipt] = useState("");

  const sendMutation = useMutation({
    mutationFn: () => sendReceipt(orderId, receipt),
    onSuccess: (page) => {
      queryClient.setQueryData(paymentQuery(orderId).queryKey, page);
      setReceipt("");
      if (page.isPaid) window.scrollTo(0, 0);
    },
  });

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    sendMutation.mutate();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {payment?.problem && !sendMutation.isPending && (
        <div role="status" className="space-y-1 rounded-md bg-charcoal p-4">
          <p className="font-bold">We got {payment.receiptNo}</p>
          <p>
            {payment.isRefused
              ? refusedPaymentText
              : customerPaymentTexts[payment.problem]}
          </p>
        </div>
      )}
      <TextField
        label="Transaction number or receipt link"
        placeholder="From the Telebirr message"
        autoComplete="off"
        autoCapitalize="characters"
        maxLength={2000}
        required
        value={receipt}
        onChange={(event) => setReceipt(event.target.value)}
      />
      {sendMutation.isError && (
        <p role="alert" className="text-[15px] font-semibold text-error">
          {sendMutation.error.message}
        </p>
      )}
      <button
        type="submit"
        disabled={sendMutation.isPending}
        className={`${buttonStyles.gold} min-h-13 w-full px-6 text-lg disabled:opacity-45`}
      >
        {sendMutation.isPending ? "Checking your payment…" : "I have paid"}
      </button>
    </form>
  );
}
