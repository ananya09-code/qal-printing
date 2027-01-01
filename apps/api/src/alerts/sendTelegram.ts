import { setTimeout as wait } from "node:timers/promises";
import { env } from "../env.ts";

export type TelegramProblem =
  "not_set_up" | "wrong_token" | "wrong_chat" | "blocked" | "no_answer";

const longestWaitMs = 10_000;
const longestPauseSeconds = 30;
// Telegram would put a wrong token in an address that doesn't exist.
const tokenShape = /^\d+:[\w-]+$/;

const problems: Record<number, TelegramProblem> = {
  400: "wrong_chat",
  401: "wrong_token",
  403: "blocked",
  404: "wrong_token",
};

export const isLiveSite = env.VERCEL_ENV === "production";

// Alerts from a preview open that preview, because its orders are not on the
// live site. On a computer there is no address that the owner's phone can open.
const siteDomain = isLiveSite
  ? env.VERCEL_PROJECT_PRODUCTION_URL
  : (env.VERCEL_BRANCH_URL ?? env.VERCEL_URL);

// Puts text into a message without it becoming formatting
export const escapeHtml = (text: string) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

const post = (token: string, message: object) =>
  fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(message),
    signal: AbortSignal.timeout(longestWaitMs),
  });

// Sends a message to the owner, with a button that opens the page, and one that
// opens the map if there is a place to deliver to. Never throws.
// Answers null, or why it was not sent. See https://core.telegram.org/bots/api
export async function sendTelegram(
  html: string,
  button: { text: string; path: string },
  mapUrl?: string,
): Promise<TelegramProblem | null> {
  const token = env.TELEGRAM_BOT_TOKEN;
  if (!token || !env.TELEGRAM_CHAT_ID) return "not_set_up";
  if (!tokenShape.test(token)) return "wrong_token";

  const buttons = [];
  if (siteDomain) {
    const url = `https://${siteDomain}${button.path}`;
    buttons.push([{ text: button.text, url }]);
  }
  if (mapUrl) buttons.push([{ text: "Open in Google Maps", url: mapUrl }]);
  const message = {
    chat_id: env.TELEGRAM_CHAT_ID,
    text: isLiveSite
      ? html
      : `🧪 <b>TEST SITE, not a real order</b>\n\n${html}`,
    parse_mode: "HTML",
    link_preview_options: { is_disabled: true },
    reply_markup: { inline_keyboard: buttons },
  };

  try {
    let res = await post(token, message);
    // Only this answer is tried again, because it says when, and that nothing
    // was sent. After a timeout, trying again could send the same alert twice.
    if (res.status === 429) {
      const body: any = await res.json();
      const seconds = Number(body.parameters?.retry_after) || 1;
      if (seconds > longestPauseSeconds) return "no_answer";
      await wait(seconds * 1000);
      res = await post(token, message);
    }
    if (res.ok) return null;

    const body: any = await res.json().catch(() => null);
    console.error("Telegram refused a message", res.status, body?.description);
    return problems[res.status] ?? "no_answer";
  } catch (error) {
    // Only the name: the whole error could show the token.
    console.error("Telegram could not be reached", (error as Error).name);
    return "no_answer";
  }
}
