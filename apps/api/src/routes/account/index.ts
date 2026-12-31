import { and, eq, isNull } from "drizzle-orm";
import { Hono } from "hono";
import {
  clearCustomerCookie,
  readCustomerCookie,
  saveCustomerCookie,
} from "../../auth/customerCookie.ts";
import {
  createCustomerSession,
  deleteCustomerSession,
  findSignedInCustomer,
} from "../../auth/customerSessions.ts";
import { countSignIn } from "../../auth/countSignIn.ts";
import { requireCustomer } from "../../auth/requireCustomer.ts";
import { db } from "../../db/client.ts";
import { customers } from "../../db/schema.ts";
import { checkAge } from "./checkAge.ts";
import { checkPhone } from "./checkPhone.ts";
import { readCustomerOrders } from "./readCustomerOrders.ts";

// What the browser may know. A saved age is never sent back, because anyone who
// types this phone number would see it.
const describe = (customer: typeof customers.$inferSelect) => ({
  phone: customer.phone,
  // True until they answer or skip the question
  askAge: customer.ageAskedAt === null,
});

export const accountRoutes = new Hono()
  // A new number makes an account. To check numbers with a code later, send the
  // code here, and only create the session once the code is right.
  .post("/sign-in", checkPhone, async (c) => {
    if (!(await countSignIn(c))) {
      const error = "Too many tries. Please wait 10 minutes and try again.";
      return c.json({ error }, 429);
    }

    const { phone } = c.req.valid("json");
    await db.insert(customers).values({ phone }).onConflictDoNothing();
    const [customer] = await db
      .select()
      .from(customers)
      .where(eq(customers.phone, phone));
    if (!customer) throw new Error("The account was not saved");

    saveCustomerCookie(c, await createCustomerSession(customer.id));
    return c.json(describe(customer), 200);
  })
  // The signed-in customer, or null for everyone else
  .get("/", async (c) => {
    const token = readCustomerCookie(c);
    const customer = token && (await findSignedInCustomer(token));
    return c.json(customer ? describe(customer) : null, 200);
  })
  .post("/sign-out", async (c) => {
    const token = readCustomerCookie(c);
    if (token) await deleteCustomerSession(token);
    clearCustomerCookie(c);
    return c.json({ ok: true }, 200);
  })
  // Everything below needs a signed-in customer.
  .use(requireCustomer)
  .get("/orders", async (c) =>
    c.json(await readCustomerOrders(c.get("customer").phone), 200),
  )
  // Saved once. Later answers are ignored, so nobody else can change it.
  .post("/age", checkAge, async (c) => {
    await db
      .update(customers)
      .set({ ...c.req.valid("json"), ageAskedAt: new Date() })
      .where(
        and(
          eq(customers.id, c.get("customer").id),
          isNull(customers.ageAskedAt),
        ),
      );
    return c.json({ ok: true }, 200);
  });
