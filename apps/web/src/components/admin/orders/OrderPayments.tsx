import {
  type AdminOrder,
  isOpenPayment,
  type OrderPayment,
  orderTotals,
} from "../../../lib/adminOrders";
import { useFormatPrice } from "../../../lib/formatPrice";
import { useFormatOrderNumber } from "../../../lib/orders";
import type { PaymentProblem } from "../../../lib/payments";
import { PaymentPictures } from "./PaymentPictures";
import { useT } from "../../../lib/language";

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

type OrderPaymentsProps = { order: AdminOrder };

// Every Telebirr payment that the customer says they made, oldest first
export function OrderPayments({ order }: OrderPaymentsProps) {
  const formatPrice = useFormatPrice();
  const t = useT();
  const { payments, paymentPictures, paidEtb } = order;
  const isWaiting = !order.isPaid && payments.some(isOpenPayment);
  if (payments.length === 0 && paidEtb === 0) return null;

  return (
    <div className="space-y-3 border-t border-line pt-4 wrap-anywhere">
      {paidEtb > 0 && (
        <p className="font-semibold">
          {t("You have {paid} of {total}", {
            paid: formatPrice(paidEtb),
            total: formatPrice(orderTotals(order).priceEtb),
          })}
        </p>
      )}
      {payments.map((payment) => (
        <PaymentRow key={payment.id} payment={payment} />
      ))}
      {paymentPictures.length > 0 && (
        <PaymentPictures pictures={paymentPictures} />
      )}
      {isWaiting && (
        <p className="font-semibold">
          {t(
            "Look for this payment in your Telebirr app before you mark the order as paid.",
          )}
          {paymentPictures.length > 0 &&
            ` ${t("A picture is not enough, because it can be fake.")}`}
        </p>
      )}
    </div>
  );
}

function PaymentRow({ payment }: { payment: OrderPayment }) {
  const formatOrderNumber = useFormatOrderNumber();
  const formatPrice = useFormatPrice();
  const t = useT();
  const { receiptNo, problem, paidEtb, alsoOn, isCounted, isRefused } = payment;

  return (
    <div className="space-y-1">
      {receiptNo && (
        <p>
          {t("Transaction number:")} <b>{receiptNo}</b>
        </p>
      )}
      {paidEtb !== null && (
        <p>{t("On the receipt: {price}", { price: formatPrice(paidEtb) })}</p>
      )}
      {!problem && <p className="text-gold">{t("Checked with Telebirr.")}</p>}
      {problem && <p>{t(ownerPaymentTexts[problem])}</p>}
      {alsoOn.length > 0 && (
        <p className="font-semibold text-error">
          {t(
            "The same number was sent for {orders}. It can only pay for one order.",
            { orders: alsoOn.map(formatOrderNumber).join(`${t(",")} `) },
          )}
        </p>
      )}
      {isCounted && <p className="text-gold">{t("You checked it.")}</p>}
      {isRefused && (
        <p className="font-semibold">
          {t(
            "You said that you didn't get this money. The customer sees that on their payment page.",
          )}
        </p>
      )}
    </div>
  );
}
