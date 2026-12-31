import { defineMiddleware } from "hono/handler";
import { readCustomerCookie } from "./customerCookie.ts";
import { type Customer, findSignedInCustomer } from "./customerSessions.ts";

export type SignedInCustomer = { Variables: { customer: Customer } };

// Stops the request unless it comes from a signed-in customer.
export const requireCustomer = defineMiddleware<SignedInCustomer>(
  async (c, next) => {
    const token = readCustomerCookie(c);
    const customer = token && (await findSignedInCustomer(token));
    if (!customer) return c.json({ error: "Please sign in." }, 401);

    c.set("customer", customer);
    await next();
  },
);
