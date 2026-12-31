import { queryOptions } from "@tanstack/react-query";
import type { InferResponseType } from "hono/client";
import { api } from "./api";

const adminOrdersApi = api.api.admin.orders;

export type AdminOrder = InferResponseType<
  typeof adminOrdersApi.$get,
  200
>[number];
export type OrderItem = AdminOrder["items"][number];
export type OrderPrint = OrderItem["prints"][number];

// The newest 100 orders
export const adminOrdersQuery = queryOptions({
  queryKey: ["admin", "orders"],
  queryFn: async () => {
    const res = await adminOrdersApi.$get();
    if (!res.ok) throw new Error("Could not load the orders");
    return res.json();
  },
});

export const orderPreviewLink = (itemId: string) =>
  `/api/admin/orders/previews/${itemId}`;

export const originalPictureLink = (printId: string) =>
  `/api/admin/orders/originals/${printId}`;
