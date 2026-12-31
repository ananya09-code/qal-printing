import { existsSync } from "node:fs";

if (existsSync(".env")) process.loadEnvFile(".env");

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error(
    "DATABASE_URL is not set. Copy apps/api/.env.example to apps/api/.env and fill it in.",
  );
}

export const env = {
  DATABASE_URL: databaseUrl,
  PORT: Number(process.env.PORT ?? 3000),
  // Only pictures need these, so everything else works without them.
  R2_ACCOUNT_ID: process.env.R2_ACCOUNT_ID,
  R2_ACCESS_KEY_ID: process.env.R2_ACCESS_KEY_ID,
  R2_SECRET_ACCESS_KEY: process.env.R2_SECRET_ACCESS_KEY,
  R2_BUCKET: process.env.R2_BUCKET,
  // Where customers pay. Without both, the site doesn't ask them to pay.
  TELEBIRR_NAME: process.env.TELEBIRR_NAME?.trim(),
  TELEBIRR_NUMBER: process.env.TELEBIRR_NUMBER?.trim(),
  // Without it, the owner checks every payment by hand.
  LINKS_ET_API_KEY: process.env.LINKS_ET_API_KEY?.trim(),
  // Where the owner gets alerts. Without both, no alerts are sent.
  TELEGRAM_BOT_TOKEN: process.env.TELEGRAM_BOT_TOKEN?.trim(),
  TELEGRAM_CHAT_ID: process.env.TELEGRAM_CHAT_ID?.trim(),
  // Vercel fills these in. "production" is the live site.
  VERCEL_ENV: process.env.VERCEL_ENV,
  VERCEL_URL: process.env.VERCEL_URL,
  VERCEL_BRANCH_URL: process.env.VERCEL_BRANCH_URL,
  VERCEL_PROJECT_PRODUCTION_URL: process.env.VERCEL_PROJECT_PRODUCTION_URL,
};
