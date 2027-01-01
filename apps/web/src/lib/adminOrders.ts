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
export type OrderPrint = OrderItem["prints"][number];

export type OrderChange = InferRequestType<typeof oneOrderApi.$patch>["json"];
export type OrderStatus = NonNullable<OrderChange["status"]>;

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

// The customer sent something, and the owner has not looked at it yet.
export const needsPaymentCheck = (order: AdminOrder) =>
  isUnpaid(order) && Boolean(order.payment?.problem) && !order.payment?.isRefused;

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

// What the customer still has to pay, and if the delivery is in it
export function findToCollect(order: AdminOrder) {
  const shirtsEtb = order.isPaid ? 0 : orderTotals(order).priceEtb;
  return {
    etb: shirtsEtb + (order.deliveryFeeEtb ?? 0),
    hasDelivery: order.deliveryFeeEtb !== null,
  };
}

export async function changeOrder(id: string, change: OrderChange) {
  const res = await oneOrderApi.$patch({ param: { id }, json: change });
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
