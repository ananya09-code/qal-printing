import { queryOptions } from "@tanstack/react-query";
import { api } from "./api";

export const customerAgesQuery = queryOptions({
  queryKey: ["admin", "customer-ages"],
  queryFn: async () => {
    const res = await api.api.admin.customers.ages.$get();
    if (!res.ok) throw new Error("Could not load the customers");
    return res.json();
  },
});

// Lets a customer who forgot their password sign up again with the same number.
export async function resetPassword(phone: string) {
  const res = await api.api.admin.customers.reset.$post({ json: { phone } });
  if (!res.ok) throw new Error((await res.json()).error);
}
