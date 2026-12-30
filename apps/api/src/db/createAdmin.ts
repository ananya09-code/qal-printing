import { createInterface } from "node:readline/promises";
import { eq } from "drizzle-orm";
import { hashPassword } from "../auth/password.ts";
import { db, sql } from "./client.ts";
import { admins, adminSessions } from "./schema.ts";

const minLength = 12;

const terminal = createInterface({
  input: process.stdin,
  output: process.stdout,
});
const email = (await terminal.question("Email: ")).trim().toLowerCase();
const password = await terminal.question(
  `Password, at least ${minLength} characters (it shows as you type): `,
);
terminal.close();

if (!email.includes("@") || password.length < minLength) {
  console.error(
    `Nothing was saved. Use a real email and at least ${minLength} characters.`,
  );
  process.exit(1);
}

const passwordHash = await hashPassword(password);
const [admin] = await db
  .insert(admins)
  .values({ email, passwordHash })
  .onConflictDoUpdate({ target: admins.email, set: { passwordHash } })
  .returning();

// A new password signs out every browser that used the old one.
if (admin) {
  await db.delete(adminSessions).where(eq(adminSessions.adminId, admin.id));
}

console.log(`${email} can now sign in.`);
await sql.end();
