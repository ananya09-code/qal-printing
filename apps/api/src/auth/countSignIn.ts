import { createHash } from "node:crypto";
import { lt, sql } from "drizzle-orm";
import type { Context } from "hono";
import { db } from "../db/client.ts";
import { signInCounts } from "../db/schema.ts";

// Many phones can share one internet address, so this can't be very low.
const mostSignIns = 30;
const windowMs = 10 * 60 * 1000; // 10 minutes

// Counts this sign-in, and answers false if its address made too many.
export async function countSignIn(c: Context) {
  // Vercel sets this itself, so visitors can't fake it. It is missing on your
  // own computer, where everyone counts as one address.
  const address = c.req.header("x-forwarded-for") ?? "local";
  const addressHash = createHash("sha256").update(address).digest("hex");

  const windowStart = new Date(Date.now() - windowMs);
  await db.delete(signInCounts).where(lt(signInCounts.startedAt, windowStart));

  const [row] = await db
    .insert(signInCounts)
    .values({ addressHash })
    .onConflictDoUpdate({
      target: signInCounts.addressHash,
      set: { count: sql`${signInCounts.count} + 1` },
    })
    .returning({ count: signInCounts.count });
  return row !== undefined && row.count <= mostSignIns;
}
