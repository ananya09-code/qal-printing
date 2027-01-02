import type { Language } from "./language";

// English days are written as in Ethiopia: "12 January", not "January 12".
export const dateLocale = (language: Language) =>
  language === "am" ? "am-ET" : "en-GB";

// "12 January", or the same in Amharic
export const formatDay = (date: string | Date, language: Language) =>
  new Date(date).toLocaleDateString(dateLocale(language), {
    day: "numeric",
    month: "long",
  });
