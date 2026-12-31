import { and, eq, ne, or, sql } from "drizzle-orm";
import { db } from "../db/client.ts";
import { orders, type PaymentProblem, payments } from "../db/schema.ts";
import type { CheckedReceipt } from "./checkReceipt.ts";

export type SavedPayment = {
  problem: PaymentProblem | null;
  paidEtb: number | null;
};

// Saves the payment, and marks the order as paid if the receipt is good and no
// other order used it. Answers what was saved, or null if the owner already knows
// it, such as when a customer sends the same number twice.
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
    const [order] = await tx
      .select({ isPaid: orders.isPaid })
      .from(orders)
      .where(eq(orders.id, orderId))
      .for("update");
    // Someone finished it while we waited for links.et.
    if (!order || order.isPaid) return null;

    const [usedBy] = await tx
      .select({ orderId: payments.orderId })
      .from(payments)
      .innerJoin(orders, eq(orders.id, payments.orderId))
      .where(
        and(
          eq(payments.receiptNo, receiptNo),
          ne(payments.orderId, orderId),
          or(payments.isConfirmed, orders.isPaid),
        ),
      )
      .limit(1);

    const [before] = await tx
      .select({
        receiptNo: payments.receiptNo,
        problem: payments.problem,
        isRefused: payments.isRefused,
      })
      .from(payments)
      .where(eq(payments.orderId, orderId));

    const problem = usedBy ? "already_used" : checked.problem;
    const isKnown =
      before?.receiptNo === receiptNo && before.problem === problem;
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
      .onConflictDoUpdate({ target: payments.orderId, set: payment });

    if (payment.isConfirmed) {
      await tx
        .update(orders)
        .set({ isPaid: true })
        .where(eq(orders.id, orderId));
    }

    return isKnown ? null : { problem, paidEtb };
  });
}
