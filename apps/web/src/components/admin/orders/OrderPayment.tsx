import { type AdminOrder, orderTotals } from "../../../lib/adminOrders";
import { formatPrice } from "../../../lib/formatPrice";
import { formatOrderNumber } from "../../../lib/orders";
import type { PaymentProblem } from "../../../lib/payments";
import { PaymentPictures } from "./PaymentPictures";

// What the owner reads when a payment wasn't confirmed by itself
const ownerPaymentTexts: Record<PaymentProblem, string> = {
  not_checked: "It could not be checked automatically.",
  not_found: "Telebirr doesn't know this number.",
  not_completed: "Telebirr says this payment is not finished.",
  wrong_receiver: "The money went to another account, not yours.",
  unclear_receiver: "The receipt doesn't clearly show that you got the money.",
  too_little: "It is less than the total.",
  too_much: "It is more than the total.",
  wrong_date: "It may have been paid before this order was made.",
  already_used: "This receipt was already used for another order.",
  only_picture: "The customer sent a picture, but no transaction number.",
};

type OrderPaymentProps = {
  order: AdminOrder;
  payment: NonNullable<AdminOrder["payment"]>;
};

// The Telebirr payment that the customer says they made
export function OrderPayment({ order, payment }: OrderPaymentProps) {
  const { receiptNo, problem, paidEtb, alsoOn, pictures, isRefused } = payment;

  return (
    <div className="space-y-1 border-t border-line pt-4 wrap-anywhere">
      {receiptNo && (
        <p>
          Transaction number: <b>{receiptNo}</b>
        </p>
      )}
      {paidEtb !== null && (
        <p>
          Paid {formatPrice(paidEtb)} of{" "}
          {formatPrice(orderTotals(order).priceEtb)}
        </p>
      )}
      {!problem && <p className="text-gold">Checked with Telebirr.</p>}
      {problem && <p>{ownerPaymentTexts[problem]}</p>}
      {alsoOn.length > 0 && (
        <p className="font-semibold text-error">
          The same number was sent for{" "}
          {alsoOn.map(formatOrderNumber).join(", ")}. It can only pay for one
          order.
        </p>
      )}
      {pictures.length > 0 && <PaymentPictures pictures={pictures} />}
      {problem && !order.isPaid && (
        <p className="font-semibold">
          {isRefused
            ? "You said that you didn't get this money. The customer sees that on their payment page."
            : "Look for this payment in your Telebirr app before you mark the order as paid."}
          {!isRefused &&
            pictures.length > 0 &&
            " A picture is not enough, because it can be fake."}
        </p>
      )}
    </div>
  );
}
