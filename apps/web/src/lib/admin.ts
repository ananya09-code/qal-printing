import { queryOptions } from "@tanstack/react-query";
import { api } from "./api";

// Any admin request can answer 401, but Hono's types only list its other answers.
const isSignedOut = (res: { status: number }) => res.status === 401;

// The signed-in admin, or null for everyone else.
export const adminQuery = queryOptions({
  queryKey: ["admin", "account"],
  queryFn: async () => {
    const res = await api.api.admin.account.$get();
    if (isSignedOut(res)) return null;
    if (!res.ok) throw new Error("Could not check who is signed in");
    return res.json();
  },
});

export async function signIn(login: { email: string; password: string }) {
  const res = await api.api.admin["sign-in"].$post({ json: login });
  if (res.status === 401) throw new Error("Wrong email or password.");
  if (!res.ok) throw new Error("Could not sign in. Please try again.");
  return res.json();
}

export async function signOut() {
  const res = await api.api.admin.account["sign-out"].$post();
  if (!res.ok && !isSignedOut(res)) throw new Error("Could not sign out");
}
