import { validator } from "hono/validator";
import {
  type MoneyChange,
  type PaymentChange,
  paymentStates,
} from "./changeOrderMoney.ts";
import { isPriceValid } from "./checkShirt.ts";

// The database allows more statuses. These are the ones the owner uses.
const ownerStatuses = [
  "placed",
  "printing",
  "ready",
  "delivered",
  "cancelled",
] as const;
type OwnerStatus = (typeof ownerStatuses)[number];

const uuid = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const mostEtb = 10_000_000;

// Answers null if it isn't an amount of money. Telebirr can have cents.
function readMoney(value: unknown) {
  const etb = typeof value === "number" ? value : NaN;
  return etb >= 0 && etb <= mostEtb ? Math.round(etb * 100) / 100 : null;
}

// Changes the status, the delivery price, how much is paid, what the owner says
// about the payments, or how often nobody answered the phone.
// What is left out stays the same.
export const checkOrderChange = validator("json", (body, c) => {
  const change: MoneyChange & {
    status?: OwnerStatus;
    deliveryFeeEtb?: number | null;
    // True adds a missed call, and false takes the last one back.
    isCallMissed?: boolean;
  } = {};

  if (body?.status !== undefined) {
    const status = ownerStatuses.find((known) => known === body.status);
    if (!status) return c.json({ error: "Pick a status from the list." }, 400);
    change.status = status;
  }
  if (body?.paidEtb !== undefined) {
    const paidEtb: number | null = readMoney(body.paidEtb);
    const paidBeforeEtb: number | null = readMoney(body.paidBeforeEtb);
    if (paidEtb === null || paidBeforeEtb === null) {
      return c.json({ error: "Enter how much you got, in birr." }, 400);
    }
    change.paidEtb = paidEtb;
    change.paidBeforeEtb = paidBeforeEtb;
  }
  if (body?.payments !== undefined) {
    const sent: PaymentChange[] = Array.isArray(body.payments)
      ? body.payments
      : [];
    change.payments = sent.filter(
      (payment) =>
        uuid.test(String(payment?.id)) && paymentStates.includes(payment.state),
    );
  }
  if (typeof body?.isCallMissed === "boolean") {
    change.isCallMissed = body.isCallMissed;
  }
  if (body?.deliveryFeeEtb !== undefined) {
    const fee: number | null = body.deliveryFeeEtb;
    if (fee !== null && fee !== 0 && !isPriceValid(fee)) {
      const error = "Enter the delivery price in whole birr, or 0 for free.";
      return c.json({ error }, 400);
    }
    change.deliveryFeeEtb = fee;
  }

  if (Object.keys(change).length === 0) {
    return c.json({ error: "Nothing to change." }, 400);
  }
  return change;
});
