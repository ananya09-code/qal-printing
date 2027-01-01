import { validator } from "hono/validator";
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

// Changes the status, the delivery price, whether it is paid, whether the owner
// refused the payment, or how often nobody answered the phone.
// What is left out stays the same.
export const checkOrderChange = validator("json", (body, c) => {
  const change: {
    status?: OwnerStatus;
    isPaid?: boolean;
    isPaymentRefused?: boolean;
    deliveryFeeEtb?: number | null;
    // True adds a missed call, and false takes the last one back.
    isCallMissed?: boolean;
  } = {};

  if (body?.status !== undefined) {
    const status = ownerStatuses.find((known) => known === body.status);
    if (!status) return c.json({ error: "Pick a status from the list." }, 400);
    change.status = status;
  }
  if (typeof body?.isPaid === "boolean") change.isPaid = body.isPaid;
  if (typeof body?.isPaymentRefused === "boolean") {
    change.isPaymentRefused = body.isPaymentRefused;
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
