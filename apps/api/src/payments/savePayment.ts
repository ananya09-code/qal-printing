import { and, eq, ne, or, sql } from "drizzle-orm";
import { db } from "../db/client.ts";
import { orders, payments } from "../db/schema.ts";
import type { CheckedReceipt } from "./checkReceipt.ts";

// Saves the payment, and marks the order as paid if the receipt is good and no
// other order used it.
export async function savePayment(orderId: string, checked: CheckedReceipt) {
  const { receiptNo, paidEtb } = checked;

  await db.transaction(async (tx) => {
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
    if (!order || order.isPaid) return;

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

    const problem = usedBy ? "already_used" : checked.problem;
    const payment = {
      receiptNo,
      paidEtb,
      problem,
      isConfirmed: problem === null,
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
  });
}
