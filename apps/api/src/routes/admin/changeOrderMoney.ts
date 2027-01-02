import { and, eq } from "drizzle-orm";
import { payments } from "../../db/schema.ts";
import {
  lockOrderMoney,
  roundEtb,
  saveOrderMoney,
  type Transaction,
} from "../../payments/orderMoney.ts";

export const paymentStates = ["open", "counted", "refused"] as const;
export type PaymentChange = {
  id: string;
  // Open: nobody has looked. Counted: the money is in paidEtb. Refused: the
  // owner didn't get it.
  state: (typeof paymentStates)[number];
};

export type MoneyChange = {
  // All the money the owner has for the shirts
  paidEtb?: number | undefined;
  // What the owner's screen showed before
  paidBeforeEtb?: number | undefined;
  payments?: PaymentChange[] | undefined;
};

// Answers false if a payment came in that the owner has not seen yet. Without
// that, its money would be lost.
export async function changeOrderMoney(
  tx: Transaction,
  orderId: string,
  { paidEtb, paidBeforeEtb, payments: changed = [] }: MoneyChange,
) {
  const money = await lockOrderMoney(tx, orderId);
  if (!money) return true;
  if (paidEtb !== undefined) {
    if (paidBeforeEtb !== roundEtb(money.paidEtb)) return false;
    await saveOrderMoney(tx, orderId, paidEtb, money.totalEtb);
  }
  for (const { id, state } of changed) {
    await tx
      .update(payments)
      .set({ isCounted: state === "counted", isRefused: state === "refused" })
      .where(
        and(
          eq(payments.id, id),
          eq(payments.orderId, orderId),
          // Telebirr already said yes to these.
          eq(payments.isConfirmed, false),
        ),
      );
  }
  return true;
}
