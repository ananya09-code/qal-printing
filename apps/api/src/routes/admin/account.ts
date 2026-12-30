import { Hono } from "hono";
import type { SignedIn } from "../../auth/requireAdmin.ts";
import {
  clearSessionCookie,
  readSessionCookie,
} from "../../auth/sessionCookie.ts";
import { deleteSession } from "../../auth/sessions.ts";

export const accountRoutes = new Hono<SignedIn>()
  .get("/", (c) => c.json(c.get("admin"), 200))
  .post("/sign-out", async (c) => {
    const token = readSessionCookie(c);
    if (token) await deleteSession(token);
    clearSessionCookie(c);
    return c.json({ ok: true }, 200);
  });
