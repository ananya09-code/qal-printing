import { count, eq, isNotNull } from "drizzle-orm";
import { Hono } from "hono";
import { forgetTries } from "../../auth/countTry.ts";
import { deleteCustomerSessions } from "../../auth/customerSessions.ts";
import { db } from "../../db/client.ts";
import { ageGroup, customers } from "../../db/schema.ts";
import { checkPhone } from "../account/checkPhone.ts";

export const adminCustomerRoutes = new Hono()
  // How many customers are in each age group. Only totals, never who.
  .get("/ages", async (c) => {
    const rows = await db
      .select({ ageGroup: customers.ageGroup, total: count() })
      .from(customers)
      .where(isNotNull(customers.ageGroup))
      .groupBy(customers.ageGroup);
    const accounts = await db.$count(customers);

    const groups = ageGroup.enumValues.map((group) => ({
      ageGroup: group,
      total: rows.find((row) => row.ageGroup === group)?.total ?? 0,
    }));
    return c.json({ accounts, groups }, 200);
  })
  // For a customer who forgot their password. They sign up again with the same
  // number. The details are erased, so whoever does that never sees them.
  .post("/reset", checkPhone, async (c) => {
    const { phone } = c.req.valid("json");
    const [customer] = await db
      .update(customers)
      .set({
        passwordHash: null,
        name: null,
        subCity: null,
        landmark: null,
        latitude: null,
        longitude: null,
      })
      .where(eq(customers.phone, phone))
      .returning({ id: customers.id });

    if (!customer) {
      return c.json({ error: "No account has this phone number." }, 404);
    }
    await deleteCustomerSessions(customer.id);
    await forgetTries(phone);
    return c.json({ ok: true }, 200);
  });
