import { eq } from "drizzle-orm";
import { Hono } from "hono";
import { validator } from "hono/validator";
import { isPasswordCorrect } from "../../auth/password.ts";
import { saveSessionCookie } from "../../auth/sessionCookie.ts";
import { createSession } from "../../auth/sessions.ts";
import { db } from "../../db/client.ts";
import { admins } from "../../db/schema.ts";

const checkSignIn = validator("json", (body, c) => {
  const { email, password } = body;
  if (typeof email !== "string" || typeof password !== "string") {
    return c.json({ error: "Enter your email and password" }, 400);
  }
  return { email: email.trim().toLowerCase(), password };
});

export const signInRoutes = new Hono().post("/", checkSignIn, async (c) => {
  const { email, password } = c.req.valid("json");
  const [admin] = await db.select().from(admins).where(eq(admins.email, email));

  if (!admin || !(await isPasswordCorrect(password, admin.passwordHash))) {
    return c.json({ error: "Wrong email or password" }, 401);
  }

  saveSessionCookie(c, await createSession(admin.id));
  return c.json({ email: admin.email }, 200);
});
