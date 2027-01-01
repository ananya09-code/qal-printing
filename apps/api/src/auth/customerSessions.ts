import { randomBytes } from "node:crypto";
import { and, eq, gt, lt } from "drizzle-orm";
import { db } from "../db/client.ts";
import { customerSessions, customers } from "../db/schema.ts";
import { hashToken, sessionSeconds } from "./sessions.ts";

export async function createCustomerSession(customerId: string) {
  const now = new Date();
  await db.delete(customerSessions).where(lt(customerSessions.expiresAt, now));

  const token = randomBytes(32).toString("base64url");
  await db.insert(customerSessions).values({
    tokenHash: hashToken(token),
    customerId,
    expiresAt: new Date(now.getTime() + sessionSeconds * 1000),
  });
  return token;
}

// Only customers who finished signing up, so their details are never empty.
export async function findSignedInCustomer(token: string) {
  const [row] = await db
    .select()
    .from(customerSessions)
    .innerJoin(customers, eq(customers.id, customerSessions.customerId))
    .where(
      and(
        eq(customerSessions.tokenHash, hashToken(token)),
        gt(customerSessions.expiresAt, new Date()),
      ),
    );
  if (!row) return null;
  const { id, phone, passwordHash, name, subCity } = row.customers;
  const { landmark, latitude, longitude } = row.customers;
  const hasPlace = landmark !== null || latitude !== null;
  if (!passwordHash || !name || !subCity || !hasPlace) return null;
  return { id, phone, name, subCity, landmark, latitude, longitude };
}

export type Customer = NonNullable<
  Awaited<ReturnType<typeof findSignedInCustomer>>
>;

export async function deleteCustomerSession(token: string) {
  await db
    .delete(customerSessions)
    .where(eq(customerSessions.tokenHash, hashToken(token)));
}

// Signs the customer out of every browser.
export async function deleteCustomerSessions(customerId: string) {
  await db
    .delete(customerSessions)
    .where(eq(customerSessions.customerId, customerId));
}
