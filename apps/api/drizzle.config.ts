import { defineConfig } from "drizzle-kit";
import { env } from "./src/env.ts";

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  // Migrations need a direct connection. On Vercel, DATABASE_URL is the pooled one.
  dbCredentials: { url: process.env.DATABASE_URL_UNPOOLED ?? env.DATABASE_URL },
});
