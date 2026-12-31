import { validator } from "hono/validator";

// The database allows more statuses. These are the ones the owner uses.
const ownerStatuses = [
  "placed",
  "printing",
  "ready",
  "delivered",
  "cancelled",
] as const;
type OwnerStatus = (typeof ownerStatuses)[number];

// Changes the status, whether it is paid, or whether the owner refused the payment.
// What is left out stays the same.
export const checkOrderChange = validator("json", (body, c) => {
  const change: {
    status?: OwnerStatus;
    isPaid?: boolean;
    isPaymentRefused?: boolean;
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

  if (Object.keys(change).length === 0) {
    return c.json({ error: "Nothing to change." }, 400);
  }
  return change;
});
