import { queryOptions } from "@tanstack/react-query";
import { isNotFound, notFound } from "@tanstack/react-router";
import type { InferResponseType } from "hono/client";
import { api } from "./api";

const paymentApi = api.api.orders[":id{[0-9a-f-]{36}}"].payment;

export type PaymentPageData = InferResponseType<typeof paymentApi.$get, 200>;
export type PaymentProblem = NonNullable<
  NonNullable<PaymentPageData["payment"]>["problem"]
>;

export const paymentQuery = (orderId: string) =>
  queryOptions({
    queryKey: ["payment", orderId],
    queryFn: async () => {
      const res = await paymentApi.$get({ param: { id: orderId } });
      if (res.status === 404) throw notFound();
      if (!res.ok) throw new Error("Could not load this order");
      return res.json();
    },
    retry: (count, error) => !isNotFound(error) && count < 3,
  });

// Sends the transaction number, and answers the order as it is after the check.
// The number, a receipt link or the whole Telebirr message all work.
export async function sendReceipt(orderId: string, receiptNo: string) {
  const res = await paymentApi.$post({
    param: { id: orderId },
    json: { receiptNo },
  });
  if (!res.ok) throw new Error((await res.json()).error);
  return res.json();
}
