import { useT } from "../../lib/language";
import type { PaymentPageData } from "../../lib/payments";
import { customerPaymentTexts, refusedPaymentText } from "./customerPaymentTexts";

type PaymentAnswerProps = {
  payment: NonNullable<PaymentPageData["payment"]>;
  page: PaymentPageData;
};

// What we have, and what we think of it
export function PaymentAnswer({ payment, page }: PaymentAnswerProps) {
  const { receiptNo, problem, isRefused } = payment;
  const { pictureCount } = page;
  const t = useT();
  if (!problem) return null;

  return (
    <div role="status" className="space-y-1 rounded-md bg-charcoal p-4">
      {receiptNo && (
        <p className="font-bold">
          {t("We got the number {number}.", { number: receiptNo })}
        </p>
      )}
      {pictureCount > 0 && (
        <p className="font-bold">
          {pictureCount === 1
            ? t("We got your picture.")
            : t("We got {count} pictures.", { count: pictureCount })}
        </p>
      )}
      <p>{t(isRefused ? refusedPaymentText : customerPaymentTexts[problem])}</p>
    </div>
  );
}
