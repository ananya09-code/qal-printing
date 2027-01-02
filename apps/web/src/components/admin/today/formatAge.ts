import { type Language, translate } from "../../../lib/language";

// "25 minutes ago", "3 hours ago" or "2 days ago"
export function formatAge(date: string, now: number, language: Language) {
  const relative = new Intl.RelativeTimeFormat(language);
  const minutes = Math.floor((now - new Date(date).getTime()) / 60_000);
  if (minutes < 1) return translate(language, "just now");
  if (minutes < 60) return relative.format(-minutes, "minute");
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return relative.format(-hours, "hour");
  return relative.format(-Math.floor(hours / 24), "day");
}
