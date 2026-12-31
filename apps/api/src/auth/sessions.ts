import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt, lt } from "drizzle-orm";
import { db } from "../db/client.ts";
import { admins, adminSessions } from "../db/schema.ts";

export const sessionSeconds = 30 * 24 * 60 * 60; // 30 days

export const hashToken = (token: string) =>
  createHash("sha256").update(token).digest("hex");

export async function createSession(adminId: string) {
  const now = new Date();
  await db.delete(adminSessions).where(lt(adminSessions.expiresAt, now));

  const token = randomBytes(32).toString("base64url");
  await db.insert(adminSessions).values({
    tokenHash: hashToken(token),
    adminId,
    expiresAt: new Date(now.getTime() + sessionSeconds * 1000),
  });
  return token;
}

export async function findSignedInAdmin(token: string) {
  const [admin] = await db
    .select({ email: admins.email })
    .from(adminSessions)
    .innerJoin(admins, eq(admins.id, adminSessions.adminId))
    .where(
      and(
        eq(adminSessions.tokenHash, hashToken(token)),
        gt(adminSessions.expiresAt, new Date()),
      ),
    );
  return admin;
}

export async function deleteSession(token: string) {
  await db
    .delete(adminSessions)
    .where(eq(adminSessions.tokenHash, hashToken(token)));
}
