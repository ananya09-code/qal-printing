import { createHash } from "node:crypto";
import { eq, lt, sql } from "drizzle-orm";
import type { Context } from "hono";
import { db } from "../db/client.ts";
import { signInCounts } from "../db/schema.ts";

const windowMs = 10 * 60 * 1000; // 10 minutes
// Many phones can share one internet address, so this can't be very low.
const mostForAddress = 100;
const mostForPhone = 10;

export const tooManyTries =
  "Too many tries. Please wait 10 minutes and try again.";

const hashKey = (key: string) => createHash("sha256").update(key).digest("hex");

// Adds one before anything is checked, so many tries at once can't pass.
async function countKey(key: string, most: number) {
  const [row] = await db
    .insert(signInCounts)
    .values({ keyHash: hashKey(key) })
    .onConflictDoUpdate({
      target: signInCounts.keyHash,
      set: { count: sql`${signInCounts.count} + 1` },
    })
    .returning({ count: signInCounts.count });
  return row !== undefined && row.count <= most;
}

// Counts this try to sign in or sign up. Answers false if there were too many.
export async function countTry(c: Context, phone: string) {
  const windowStart = new Date(Date.now() - windowMs);
  await db.delete(signInCounts).where(lt(signInCounts.startedAt, windowStart));

  // Vercel sets this itself, so visitors can't fake it. It is missing on your
  // own computer, where everyone counts as one address.
  const address = c.req.header("x-forwarded-for") ?? "local";
  return (
    (await countKey(address, mostForAddress)) &&
    (await countKey(phone, mostForPhone))
  );
}

// After the right password, the wrong tries no longer count.
export async function forgetTries(phone: string) {
  await db.delete(signInCounts).where(eq(signInCounts.keyHash, hashKey(phone)));
}
