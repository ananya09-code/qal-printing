import { queryOptions } from "@tanstack/react-query";
import type { InferRequestType, InferResponseType } from "hono/client";
import { api } from "./api";

const adminOrdersApi = api.api.admin.orders;
const oneOrderApi = adminOrdersApi[":id{[0-9a-f-]{36}}"];

export type AdminOrder = InferResponseType<
  typeof adminOrdersApi.$get,
  200
>[number];
export type OrderItem = AdminOrder["items"][number];
export type OrderPayment = AdminOrder["payments"][number];
export type OrderPrint = OrderItem["prints"][number];

export type OrderChange = InferRequestType<typeof oneOrderApi.$patch>["json"];
export type OrderStatus = NonNullable<OrderChange["status"]>;
export type OrderCorrection = InferRequestType<
  typeof oneOrderApi.details.$put
>["json"];

// The steps of an order, in the order they happen
export const orderStatuses: OrderStatus[] = [
  "placed",
  "printing",
  "ready",
  "delivered",
  "cancelled",
];

// What the Orders page can show: one status, or every order without a payment
export const orderFilters = [...orderStatuses, "unpaid"] as const;
export type OrderFilterName = (typeof orderFilters)[number];

export const isUnpaid = ({ isPaid, status }: AdminOrder) =>
  !isPaid && status !== "cancelled";

// The customer sent it, and the owner has not decided about it yet.
export const isOpenPayment = (payment: OrderPayment) =>
  payment.problem !== null &&
  !payment.isConfirmed &&
  !payment.isCounted &&
  !payment.isRefused;

export const needsPaymentCheck = (order: AdminOrder) =>
  isUnpaid(order) && order.payments.some(isOpenPayment);

// Up to 300 orders, newest first. Unfinished ones are never left out for
// finished ones.
export const adminOrdersQuery = queryOptions({
  queryKey: ["admin", "orders"],
  queryFn: async () => {
    const res = await adminOrdersApi.$get();
    if (!res.ok) throw new Error("Could not load the orders");
    return res.json();
  },
});

export const orderTotals = ({ items }: AdminOrder) => ({
  shirtCount: items.reduce((sum, item) => sum + item.quantity, 0),
  // Without delivery
  priceEtb: items.reduce(
    (sum, item) => sum + item.quantity * item.unitPriceEtb,
    0,
  ),
});

const roundEtb = (etb: number) => Math.round(etb * 100) / 100;

// What is missing for the shirts, or what the customer paid too much
export function findBalance(order: AdminOrder) {
  const leftEtb = roundEtb(orderTotals(order).priceEtb - order.paidEtb);
  return { leftEtb: Math.max(0, leftEtb), tooMuchEtb: Math.max(0, -leftEtb) };
}

// What the customer still has to pay, and if the delivery is in it
export function findToCollect(order: AdminOrder) {
  return {
    etb: findBalance(order).leftEtb + (order.deliveryFeeEtb ?? 0),
    hasDelivery: order.deliveryFeeEtb !== null,
  };
}

// The change that says how much money the owner has for the shirts. Every payment
// they had to look at is then done.
export const countMoney = (
  order: AdminOrder,
  paidEtb: number,
): OrderChange => ({
  paidEtb,
  paidBeforeEtb: order.paidEtb,
  payments: order.payments
    .filter(isOpenPayment)
    .map(({ id }) => ({ id, state: "counted" as const })),
});

export const markPaid = (order: AdminOrder) =>
  countMoney(order, orderTotals(order).priceEtb);

// After a wrong "Mark as paid". The payments wait for the owner again.
export const markUnpaid = (order: AdminOrder): OrderChange => ({
  paidEtb: 0,
  paidBeforeEtb: order.paidEtb,
  payments: order.payments
    .filter((payment) => payment.isCounted)
    .map(({ id }) => ({ id, state: "open" as const })),
});

export const refusePayments = (order: AdminOrder): OrderChange => ({
  payments: order.payments
    .filter(isOpenPayment)
    .map(({ id }) => ({ id, state: "refused" as const })),
});

export const reopenPayments = (order: AdminOrder): OrderChange => ({
  payments: order.payments
    .filter((payment) => payment.isRefused)
    .map(({ id }) => ({ id, state: "open" as const })),
});

export async function changeOrder(id: string, change: OrderChange) {
  const res = await oneOrderApi.$patch({ param: { id }, json: change });
  if (!res.ok) throw new Error((await res.json()).error);
}

export async function correctOrder(id: string, correction: OrderCorrection) {
  const res = await oneOrderApi.details.$put({
    param: { id },
    json: correction,
  });
  if (!res.ok) throw new Error((await res.json()).error);
}

export const orderPreviewLink = (itemId: string) =>
  `/api/admin/orders/previews/${itemId}`;

export const printFileLink = (printId: string) =>
  `/api/admin/orders/prints/${printId}`;

export const originalPictureLink = (printId: string) =>
  `/api/admin/orders/originals/${printId}`;

export const paymentPictureLink = (pictureId: string) =>
  `/api/admin/orders/payment-pictures/${pictureId}`;
