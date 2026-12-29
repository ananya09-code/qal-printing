import { existsSync } from "node:fs";

if (existsSync(".env")) process.loadEnvFile(".env");

const isProduction = process.env.NODE_ENV === "production";

// Locally, DATABASE_URL defaults to the docker-compose database.
// In production it has to be set, or the server refuses to start.
const databaseUrl =
  process.env.DATABASE_URL ??
  (isProduction ? undefined : "postgres://qal:qal@localhost:5433/qal");

if (!databaseUrl) throw new Error("DATABASE_URL is not set");

export const env = {
  DATABASE_URL: databaseUrl,
  PORT: Number(process.env.PORT ?? 3000),
};
