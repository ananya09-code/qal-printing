import { and, eq, ne, or, sql } from "drizzle-orm";
import { db } from "../db/client.ts";
import { type PaymentProblem, payments } from "../db/schema.ts";
import type { CheckedReceipt } from "./checkReceipt.ts";
import { lockOrderMoney, saveOrderMoney } from "./orderMoney.ts";

export type SavedPayment = {
  problem: PaymentProblem | null;
  paidEtb: number | null;
};

// Saves the payment. If the receipt is good and no other order used it, its
// money is added to what the customer paid before. Answers what was saved, or
// null if the owner already knows it, such as when a customer sends the same
// number twice.
export async function savePayment(
  orderId: string,
  checked: CheckedReceipt,
): Promise<SavedPayment | null> {
  const { receiptNo, paidEtb } = checked;

  return db.transaction(async (tx) => {
    // Two orders sending the same receipt at once wait for each other here.
    await tx.execute(
      sql`select pg_advisory_xact_lock(hashtextextended(${receiptNo}, 0))`,
    );
    const money = await lockOrderMoney(tx, orderId);
    // Someone finished it while we waited for links.et.
    if (!money || money.order.isPaid) return null;

    const isSameReceipt = eq(payments.receiptNo, receiptNo);
    const [usedBy] = await tx
      .select({ orderId: payments.orderId })
      .from(payments)
      .where(
        and(
          isSameReceipt,
          ne(payments.orderId, orderId),
          or(payments.isConfirmed, payments.isCounted),
        ),
      )
      .limit(1);

    const [before] = await tx
      .select()
      .from(payments)
      .where(and(eq(payments.orderId, orderId), isSameReceipt));
    // Its money is already in the order.
    if (before?.isConfirmed || before?.isCounted) return null;

    const problem = usedBy ? "already_used" : checked.problem;
    const isKnown = before?.problem === problem;
    const payment = {
      receiptNo,
      paidEtb,
      problem,
      isConfirmed: problem === null,
      // The owner looks again only if something is new.
      isRefused: isKnown && before.isRefused,
      createdAt: new Date(),
    };
    await tx
      .insert(payments)
      .values({ orderId, ...payment })
      .onConflictDoUpdate({
        target: [payments.orderId, payments.receiptNo],
        set: payment,
      });

    if (payment.isConfirmed) {
      const allPaidEtb = money.paidEtb + (paidEtb ?? 0);
      await saveOrderMoney(tx, orderId, allPaidEtb, money.totalEtb);
    }

    return isKnown ? null : { problem, paidEtb };
  });
}
