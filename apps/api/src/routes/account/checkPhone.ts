import { validator } from "hono/validator";
import { phoneProblem, readPhone } from "../orders/checkCustomer.ts";

export const checkPhone = validator("json", (body, c) => {
  const phone = readPhone(body?.phone);
  return phone ? { phone } : c.json({ error: phoneProblem }, 400);
});
