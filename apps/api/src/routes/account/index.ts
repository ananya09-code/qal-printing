import { eq, isNull } from "drizzle-orm";
import { Hono } from "hono";
import { countTry, forgetTries, tooManyTries } from "../../auth/countTry.ts";
import {
  clearCustomerCookie,
  readCustomerCookie,
  saveCustomerCookie,
} from "../../auth/customerCookie.ts";
import {
  createCustomerSession,
  type Customer,
  deleteCustomerSession,
  deleteCustomerSessions,
  findSignedInCustomer,
} from "../../auth/customerSessions.ts";
import { hashPassword, isPasswordCorrect } from "../../auth/password.ts";
import { requireCustomer } from "../../auth/requireCustomer.ts";
import { db } from "../../db/client.ts";
import { customers } from "../../db/schema.ts";
import { checkDetails } from "./checkDetails.ts";
import { checkSignIn } from "./checkSignIn.ts";
import { checkNewPassword, checkSignUp } from "./checkSignUp.ts";
import { readCustomerOrders } from "./readCustomerOrders.ts";

// What the browser may know about the customer who is signed in
const describe = ({ id, ...details }: Customer) => details;

export const accountRoutes = new Hono()
  // Makes an account, or finishes one that has no password.
  .post("/sign-up", checkSignUp, async (c) => {
    const { password, ...sent } = c.req.valid("json");
    if (!(await countTry(c, sent.phone))) {
      return c.json({ error: tooManyTries }, 429);
    }

    const account = {
      ...sent,
      passwordHash: await hashPassword(password),
      ageAskedAt: new Date(),
    };
    const [customer] = await db
      .insert(customers)
      .values(account)
      .onConflictDoUpdate({
        target: customers.phone,
        set: account,
        setWhere: isNull(customers.passwordHash),
      })
      .returning({ id: customers.id });
    if (!customer) {
      const error = "This number already has an account. Sign in instead.";
      return c.json({ error }, 409);
    }

    await deleteCustomerSessions(customer.id);
    saveCustomerCookie(c, await createCustomerSession(customer.id));
    const { ageGroup, ...details } = sent;
    return c.json(details, 200);
  })
  .post("/sign-in", checkSignIn, async (c) => {
    const { phone, password } = c.req.valid("json");
    if (!(await countTry(c, phone))) {
      return c.json({ error: tooManyTries }, 429);
    }

    const [saved] = await db
      .select({ id: customers.id, passwordHash: customers.passwordHash })
      .from(customers)
      .where(eq(customers.phone, phone));
    if (!saved?.passwordHash) {
      const error = "This number has no account yet. Sign up first.";
      return c.json({ error }, 401);
    }
    if (!(await isPasswordCorrect(password, saved.passwordHash))) {
      return c.json({ error: "Wrong phone number or password." }, 401);
    }

    await forgetTries(phone);
    const token = await createCustomerSession(saved.id);
    const customer = await findSignedInCustomer(token);
    if (!customer) throw new Error("The customer was not signed in");
    saveCustomerCookie(c, token);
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
  .put("/password", checkNewPassword, async (c) => {
    const { id, phone } = c.get("customer");
    const { oldPassword, password } = c.req.valid("json");
    if (!(await countTry(c, phone))) {
      return c.json({ error: tooManyTries }, 429);
    }

    const [saved] = await db
      .select({ passwordHash: customers.passwordHash })
      .from(customers)
      .where(eq(customers.id, id));
    if (
      !saved?.passwordHash ||
      !(await isPasswordCorrect(oldPassword, saved.passwordHash))
    ) {
      return c.json({ error: "Your old password is wrong." }, 400);
    }

    await forgetTries(phone);
    await db
      .update(customers)
      .set({ passwordHash: await hashPassword(password) })
      .where(eq(customers.id, id));
    // Signs out every other browser.
    await deleteCustomerSessions(id);
    saveCustomerCookie(c, await createCustomerSession(id));
    return c.json({ ok: true }, 200);
  })
  // For the next orders. Old orders keep the address they were sent with.
  .put("/details", checkDetails, async (c) => {
    const customer = c.get("customer");
    const details = c.req.valid("json");
    await db
      .update(customers)
      .set(details)
      .where(eq(customers.id, customer.id));
    return c.json(describe({ ...customer, ...details }), 200);
  });
