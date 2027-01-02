import { eq, sql } from "drizzle-orm";
import type { db } from "../db/client.ts";
import {
  orderItems,
  orders,
  type PaymentProblem,
  type payments,
} from "../db/schema.ts";

export type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

type Item = { quantity: number; unitPriceEtb: number };
type Money = { isPaid: boolean; paidEtb: number | null };
type Payment = Pick<
  typeof payments.$inferSelect,
  "problem" | "isConfirmed" | "isCounted" | "isRefused"
>;

// Adding cents can give 99.99999999999.
export const roundEtb = (etb: number) => Math.round(etb * 100) / 100;

// The price of the shirts, without delivery
export const addUp = (items: Item[]) =>
  items.reduce((sum, item) => sum + item.quantity * item.unitPriceEtb, 0);

// The money the owner has for an order
export const readPaidEtb = ({ isPaid, paidEtb }: Money, totalEtb: number) =>
  paidEtb ?? (isPaid ? totalEtb : 0);

// The same in SQL
export const paidEtbSql = (totalEtb: ReturnType<typeof sql>) =>
  sql`coalesce(${orders.paidEtb}, case when ${orders.isPaid} then ${totalEtb} else 0 end)`;

// Nobody has decided about this payment yet.
export const isOpen = (payment: Payment) =>
  payment.problem !== null &&
  !payment.isConfirmed &&
  !payment.isCounted &&
  !payment.isRefused;

// With these, the customer has to do something first. Every other problem is for
// the owner to look at.
const problemsForCustomer: (PaymentProblem | null)[] = [
  "not_completed",
  "wrong_receiver",
  "too_little",
  "already_used",
];

export const isForOwner = ({ problem }: Pick<Payment, "problem">) =>
  !problemsForCustomer.includes(problem);

// Reads an order's money and lets nobody else change it until the end of the
// transaction. Answers null if there is no such order.
export async function lockOrderMoney(tx: Transaction, orderId: string) {
  const [order] = await tx
    .select()
    .from(orders)
    .where(eq(orders.id, orderId))
    .for("update");
  if (!order) return null;

  const items = await tx
    .select()
    .from(orderItems)
    .where(eq(orderItems.orderId, orderId));
  const totalEtb = addUp(items);
  return { order, items, totalEtb, paidEtb: readPaidEtb(order, totalEtb) };
}

// The only place that says if an order is paid. Call it after every change to
// its money or its shirts.
export async function saveOrderMoney(
  tx: Transaction,
  orderId: string,
  paidEtb: number,
  totalEtb: number,
) {
  const rounded = roundEtb(paidEtb);
  await tx
    .update(orders)
    .set({ paidEtb: rounded, isPaid: rounded >= totalEtb })
    .where(eq(orders.id, orderId));
}
