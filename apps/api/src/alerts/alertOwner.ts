import { waitUntil } from "@vercel/functions";
import type { PaymentProblem } from "../db/schema.ts";
import type { SavedPayment } from "../payments/savePayment.ts";
import { escapeHtml, sendTelegram } from "./sendTelegram.ts";

type AlertedOrder = {
  orderNumber: number;
  subCity: string;
  latitude: number | null;
  longitude: number | null;
  totalEtb: number;
  items: {
    shirtName: string;
    color: string;
    size: string;
    quantity: number;
  }[];
};

const mostLines = 8;
const longestName = 60;

const formatPrice = (etb: number) => `${etb.toLocaleString("en-US")} ETB`;

// Customers type their area. Without dots, slashes and new lines, nobody can put
// a link or a false line in the owner's message.
const cleanArea = (area: string) =>
  area.replace(/[^\p{L}\p{M}\p{N}'(),-]+/gu, " ").trim();

const shortName = (name: string) =>
  name.length > longestName ? `${name.slice(0, longestName)}…` : name;

// Why the owner must look at a payment. The Orders page says the same.
const problemTexts: Record<PaymentProblem, string> = {
  not_checked: "It could not be checked automatically.",
  not_found: "Telebirr doesn't know the number the customer sent.",
  not_completed: "Telebirr says this payment is not finished.",
  wrong_receiver: "The money went to another account, not yours.",
  unclear_receiver: "The receipt doesn't clearly show that you got the money.",
  too_little: "It is less than the total.",
  too_much: "It is more than the total.",
  wrong_date: "It may have been paid before this order was made.",
  already_used: "This receipt was already used for another order.",
  only_picture: "The customer sent a picture, but no transaction number.",
};

// Vercel lets this finish after the customer has their answer. It never throws,
// so an alert can't stop or delay an order.
function send(lines: string[], orderNumber: number, mapUrl?: string) {
  const path = `/admin/orders?open=${orderNumber}#order-${orderNumber}`;
  const button = { text: "Open the order", path };
  waitUntil(sendTelegram(lines.join("\n"), button, mapUrl));
}

export function alertNewOrder(order: AlertedOrder) {
  const { orderNumber, subCity, latitude, longitude, totalEtb, items } = order;
  const shirts = items
    .slice(0, mostLines)
    .map(
      ({ quantity, shirtName, color, size }) =>
        `${quantity} × ${escapeHtml(shortName(shirtName))} (${color}, ${size})`,
    );
  const leftOut = items.length - shirts.length;
  if (leftOut > 0) shirts.push(`and ${leftOut} more, see the order`);

  const lines = [
    `🛒 <b>New order QAL-${orderNumber}</b>`,
    ...shirts,
    "",
    `Total: <b>${formatPrice(totalEtb)}</b>, without delivery`,
    `Area: ${cleanArea(subCity)}`,
  ];
  // The customer reads that their place goes to Telegram before they send it.
  // The site has the same link: apps/web/src/lib/places.ts
  const mapUrl =
    latitude === null || longitude === null
      ? undefined
      : `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
  send(lines, orderNumber, mapUrl);
}

// The order as it is after the payment
type PaidOrder = {
  orderNumber: number;
  totalEtb: number;
  leftEtb: number;
  tooMuchEtb: number;
};

function describeGoodPayment(order: PaidOrder, paidEtb: number) {
  const { orderNumber, totalEtb, leftEtb, tooMuchEtb } = order;
  const checked = `${formatPrice(paidEtb)}, checked with Telebirr.`;
  if (leftEtb > 0) {
    return [
      `🟡 <b>QAL-${orderNumber} is partly paid</b>`,
      checked,
      `Still missing: <b>${formatPrice(leftEtb)}</b> of ${formatPrice(totalEtb)}. The customer sees this too.`,
    ];
  }
  return [
    `✅ <b>QAL-${orderNumber} is paid</b>`,
    `${checked} You don't need to check it.`,
    ...(tooMuchEtb > 0
      ? [`The customer paid <b>${formatPrice(tooMuchEtb)}</b> too much.`]
      : []),
  ];
}

export function alertPayment(
  order: PaidOrder,
  { problem, paidEtb }: SavedPayment,
) {
  const { orderNumber, leftEtb } = order;
  const lines = problem
    ? [
        `⚠️ <b>Check the payment for QAL-${orderNumber}</b>`,
        problemTexts[problem],
        ...(paidEtb === null
          ? []
          : [`On the receipt: ${formatPrice(paidEtb)}`]),
        `Left to pay: ${formatPrice(leftEtb)}`,
        "",
        "Look for it in your Telebirr app before you mark the order as paid.",
      ]
    : describeGoodPayment(order, paidEtb ?? 0);
  send(lines, orderNumber);
}

// The picture itself is never sent to Telegram, because it shows names and
// accounts.
export function alertPaymentPicture(
  order: PaidOrder,
  problem: PaymentProblem | null,
) {
  const { orderNumber, leftEtb } = order;
  const lines = [
    `📎 <b>QAL-${orderNumber}: the customer added a payment picture</b>`,
    ...(problem ? [problemTexts[problem]] : []),
    `Left to pay: ${formatPrice(leftEtb)}`,
    "",
    "Pictures can be fake. Look for the money in your Telebirr app before you mark the order as paid.",
  ];
  send(lines, orderNumber);
}
