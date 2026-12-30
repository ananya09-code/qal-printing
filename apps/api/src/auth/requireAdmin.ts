import { defineMiddleware } from "hono/handler";
import { readSessionCookie } from "./sessionCookie.ts";
import { findSignedInAdmin } from "./sessions.ts";

export type SignedIn = { Variables: { admin: { email: string } } };

// Stops the request unless it comes from a signed-in admin.
export const requireAdmin = defineMiddleware<SignedIn>(async (c, next) => {
  const token = readSessionCookie(c);
  const admin = token && (await findSignedInAdmin(token));
  if (!admin) return c.json({ error: "Please sign in" }, 401);

  c.set("admin", admin);
  await next();
});
