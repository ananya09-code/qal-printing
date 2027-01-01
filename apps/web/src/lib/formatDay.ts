import type { Language } from "./language";

// "12 January", or the same in Amharic
export const formatDay = (date: string | Date, language: Language) =>
  new Date(date).toLocaleDateString(language === "am" ? "am-ET" : "en-GB", {
    day: "numeric",
    month: "long",
  });
