import { queryOptions } from "@tanstack/react-query";
import type { InferResponseType } from "hono/client";
import { api } from "./api";

const customersApi = api.api.admin.customers;

export type AdminCustomer = InferResponseType<
  typeof customersApi.$get,
  200
>[number];

// Everyone with an account or an order. Who spent the most is first.
export const adminCustomersQuery = queryOptions({
  queryKey: ["admin", "customers"],
  queryFn: async () => {
    const res = await customersApi.$get();
    if (!res.ok) throw new Error("Could not load the customers");
    return res.json();
  },
});

export const customerAgesQuery = queryOptions({
  queryKey: ["admin", "customer-ages"],
  queryFn: async () => {
    const res = await customersApi.ages.$get();
    if (!res.ok) throw new Error("Could not load the age groups");
    return res.json();
  },
});

// Answers a new password for a customer who forgot theirs.
export async function resetPassword(phone: string) {
  const res = await customersApi.reset.$post({ json: { phone } });
  if (!res.ok) throw new Error((await res.json()).error);
  return (await res.json()).password;
}
