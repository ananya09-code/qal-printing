import { randomInt } from "node:crypto";
import { count, eq, isNotNull, sql } from "drizzle-orm";
import { Hono } from "hono";
import { forgetTries } from "../../auth/countTry.ts";
import { deleteCustomerSessions } from "../../auth/customerSessions.ts";
import { hashPassword } from "../../auth/password.ts";
import { db } from "../../db/client.ts";
import { ageGroup, customers } from "../../db/schema.ts";
import { paidEtbSql } from "../../payments/orderMoney.ts";
import { checkPhone } from "../account/checkPhone.ts";

const itemsEtb = sql`sum(order_items.quantity * order_items.unit_price_etb)`;
const mostCustomers = 1000;

// Easy to read out on the phone. Each number of four digits is random.
const makePassword = () =>
  Array.from({ length: 3 }, () => randomInt(1000, 10_000)).join("-");

export const adminCustomerRoutes = new Hono()
  // Everyone with an account or an order, by phone number. Who spent most is
  // first. Cancelled orders don't count, and the money is without delivery.
  .get("/", async (c) => {
    const rows = await db.execute<{
      phone: string;
      name: string | null;
      hasAccount: boolean;
      orderCount: number;
      spentEtb: number;
    }>(sql`
      with order_totals as (
        select
          orders.*,
          least(${paidEtbSql(itemsEtb)}, ${itemsEtb}) as spent_etb
        from orders
        left join order_items on order_items.order_id = orders.id
        group by orders.id
      ), totals as (
        select
          phone,
          (array_agg(customer_name order by order_number desc))[1] as name,
          count(*) filter (where status <> 'cancelled')::int as order_count,
          coalesce(sum(spent_etb) filter (where status <> 'cancelled'), 0)::float8
            as spent_etb
        from order_totals
        group by phone
      )
      select
        phone,
        coalesce(customers.name, totals.name) as name,
        customers.id is not null as "hasAccount",
        coalesce(totals.order_count, 0) as "orderCount",
        coalesce(totals.spent_etb, 0) as "spentEtb"
      from totals
      full join customers using (phone)
      order by "spentEtb" desc, "orderCount" desc, name
      limit ${mostCustomers}
    `);
    return c.json([...rows], 200);
  })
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
  // For a customer who forgot their password. Makes a new one, which the owner
  // tells them on the phone. Only its hash is saved, so it shows once.
  .post("/reset", checkPhone, async (c) => {
    const { phone } = c.req.valid("json");
    const [customer] = await db
      .select({ id: customers.id, passwordHash: customers.passwordHash })
      .from(customers)
      .where(eq(customers.phone, phone));

    if (!customer) {
      return c.json({ error: "No account has this phone number." }, 404);
    }
    if (!customer.passwordHash) {
      const error =
        "This account has no password. Ask them to sign up with this number.";
      return c.json({ error }, 409);
    }
    const password = makePassword();
    await db
      .update(customers)
      .set({ passwordHash: await hashPassword(password) })
      .where(eq(customers.id, customer.id));
    await deleteCustomerSessions(customer.id);
    await forgetTries(phone);
    return c.json({ password }, 200);
  });
