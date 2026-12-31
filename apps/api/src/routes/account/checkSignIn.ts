import { validator } from "hono/validator";
import { phoneProblem, readPhone } from "./readDetails.ts";

export const checkSignIn = validator("json", (body, c) => {
  const phone = readPhone(body?.phone);
  if (!phone) return c.json({ error: phoneProblem }, 400);

  const password: string = body?.password;
  if (typeof password !== "string" || !password) {
    return c.json({ error: "Enter your password." }, 400);
  }
  return { phone, password };
});
