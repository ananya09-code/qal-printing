import type { PaymentProblem } from "../../lib/payments";

const weCheck = "Your order is safe. We will check the payment ourselves.";

// What the customer reads when the payment isn't confirmed by itself
export const customerPaymentTexts: Record<PaymentProblem, string> = {
  not_checked: weCheck,
  only_picture: weCheck,
  unclear_receiver: weCheck,
  wrong_date: weCheck,
  not_found:
    "Telebirr doesn't know this number yet. Check it and send it again. If it is right, we will check it ourselves.",
  not_completed:
    "Telebirr says this payment is not finished. Look in your Telebirr app, then send the number again.",
  wrong_receiver:
    "This payment went to another account. Check the Telebirr number above. If you think this is wrong, tell us when we call you.",
  too_little:
    "This payment is less than the price of your order. We will call you about the rest.",
  too_much:
    "This payment is more than the price of your order. We will check it and call you.",
  already_used:
    "This number was already used for another order. Send the number of the payment for this order.",
};

// What the customer reads after the owner looked and found nothing
export const refusedPaymentText =
  "We looked, but we did not get this payment. Check the Telebirr number above, then send the right transaction number.";
