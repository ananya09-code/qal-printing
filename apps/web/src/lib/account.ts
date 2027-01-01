import { queryOptions } from "@tanstack/react-query";
import type { InferRequestType, InferResponseType } from "hono/client";
import { api } from "./api";

const accountApi = api.api.account;

export type CustomerOrder = InferResponseType<
  typeof accountApi.orders.$get,
  200
>[number];
export type SignUp = InferRequestType<
  (typeof accountApi)["sign-up"]["$post"]
>["json"];
export type AgeGroup = NonNullable<SignUp["ageGroup"]>;
// What a customer can change later
export type Details = Pick<
  SignUp,
  "name" | "subCity" | "landmark" | "latitude" | "longitude"
>;
export type Account = Details & { phone: string };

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

// The number already has an account, so they should sign in.
export class HasAccountError extends Error {}

export async function signUp(form: SignUp) {
  const res = await accountApi["sign-up"].$post({ json: form });
  if (res.status === 409) throw new HasAccountError((await res.json()).error);
  if (!res.ok) throw new Error((await res.json()).error);
  return res.json();
}

export async function signIn(login: { phone: string; password: string }) {
  const res = await accountApi["sign-in"].$post({ json: login });
  if (!res.ok) throw new Error((await res.json()).error);
  return res.json();
}

export async function signOut() {
  const res = await accountApi["sign-out"].$post();
  if (!res.ok) throw new Error("Could not sign out");
}

// Saves the name and address, and answers the whole account.
export async function saveDetails(details: Details) {
  const res = await accountApi.details.$put({ json: details });
  if (!res.ok) throw new Error((await res.json()).error);
  return res.json();
}

// Signs out every other phone and computer.
export async function changePassword(passwords: {
  oldPassword: string;
  password: string;
}) {
  const res = await accountApi.password.$put({ json: passwords });
  if (!res.ok) throw new Error((await res.json()).error);
}

// A number as the customer typed it, such as "+251 911223344" or "911223344",
// becomes "0911 22 33 44".
export const formatTypedPhone = (typed: string) =>
  formatPhone(`+251${typed.replace(/\D/g, "").slice(-9)}`);

// "+251911223344" becomes "0911 22 33 44".
export const formatPhone = (phone: string) =>
  phone.replace(/^\+251(\d{3})(\d{2})(\d{2})(\d{2})$/, "0$1 $2 $3 $4");
