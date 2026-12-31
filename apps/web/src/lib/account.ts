import { queryOptions } from "@tanstack/react-query";
import type { InferRequestType, InferResponseType } from "hono/client";
import { api } from "./api";

const accountApi = api.api.account;

export type CustomerOrder = InferResponseType<
  typeof accountApi.orders.$get,
  200
>[number];
export type AgeGroup = NonNullable<
  InferRequestType<typeof accountApi.age.$post>["json"]["ageGroup"]
>;

export const ageGroups: Record<AgeGroup, string> = {
  under_18: "Under 18",
  "18_to_24": "18 to 24",
  "25_to_34": "25 to 34",
  "35_to_44": "35 to 44",
  "45_and_over": "45 and over",
};

// The signed-in customer, or null for everyone else. Not the shop owner, who
// signs in separately.
export const accountQuery = queryOptions({
  queryKey: ["account"],
  queryFn: async () => {
    const res = await accountApi.$get();
    if (!res.ok) throw new Error("Could not check who is signed in");
    return res.json();
  },
});

// Every order with the customer's phone number, newest first
export const accountOrdersQuery = queryOptions({
  queryKey: ["account", "orders"],
  queryFn: async () => {
    const res = await accountApi.orders.$get();
    if (!res.ok) throw new Error("Could not load your orders");
    return res.json();
  },
});

export async function signIn(phone: string) {
  const res = await accountApi["sign-in"].$post({ json: { phone } });
  if (!res.ok) throw new Error((await res.json()).error);
  return res.json();
}

export async function signOut() {
  const res = await accountApi["sign-out"].$post();
  if (!res.ok) throw new Error("Could not sign out");
}

// Null means the customer skipped the question.
export async function sendAge(ageGroup: AgeGroup | null) {
  const res = await accountApi.age.$post({ json: { ageGroup } });
  if (!res.ok) throw new Error("Could not save it. Please try again.");
}

// "+251911223344" becomes "0911 22 33 44".
export const formatPhone = (phone: string) =>
  phone.replace(/^\+251(\d{3})(\d{2})(\d{2})(\d{2})$/, "0$1 $2 $3 $4");
