import { Hono } from "hono";
import {
  isLiveSite,
  sendTelegram,
  type TelegramProblem,
} from "../../alerts/sendTelegram.ts";

const vercelPlace = isLiveSite ? "Production" : "Preview";

const problemTexts: Record<TelegramProblem, string> = {
  not_set_up: `Telegram is not set up here yet. In Vercel, add TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID for ${vercelPlace}, then deploy again.`,
  wrong_token:
    "Telegram doesn't know this bot. Copy the token from BotFather again into TELEGRAM_BOT_TOKEN in Vercel, then deploy again.",
  wrong_chat:
    "Telegram can't find your chat. Open your bot in Telegram and press Start. If it still fails, check TELEGRAM_CHAT_ID in Vercel.",
  blocked:
    "The bot is not allowed to write to you. Open your bot in Telegram and press Start.",
  no_answer: "Telegram did not answer. Try again in a minute.",
};

export const adminAlertRoutes = new Hono()
  // Lets the owner see if alerts arrive, without making an order.
  .post("/test", async (c) => {
    const problem = await sendTelegram(
      "👋 <b>Test message</b>\nIt works. New orders and payments will show here.",
      { text: "Open the orders", path: "/admin/orders" },
    );
    if (problem) return c.json({ error: problemTexts[problem] }, 409);
    return c.json({ ok: true }, 200);
  });
