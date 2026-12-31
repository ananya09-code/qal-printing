import { count, isNotNull } from "drizzle-orm";
import { Hono } from "hono";
import { db } from "../../db/client.ts";
import { ageGroup, customers } from "../../db/schema.ts";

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
  });
