import { useSyncExternalStore } from "react";
import { amharic } from "./amharic";

export type Language = "en" | "am";

const storageKey = "qal-language";
const listeners = new Set<() => void>();
let chosen: Language | undefined;

// Storage can be turned off. Then the choice lasts until the page is closed.
function getLanguage(): Language {
  if (chosen) return chosen;
  try {
    chosen = localStorage.getItem(storageKey) === "am" ? "am" : "en";
  } catch {
    chosen = "en";
  }
  return chosen;
}

export function setLanguage(language: Language) {
  chosen = language;
  try {
    localStorage.setItem(storageKey, language);
  } catch {
    // See above.
  }
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const useLanguage = () =>
  useSyncExternalStore(subscribe, getLanguage, () => "en" as const);

type Values = Record<string, string | number>;

// Translates a sentence. The English sentence is the key, so a sentence that is
// not in amharic.ts yet shows in English. {name} is filled in from the values.
export function translate(language: Language, text: string, values?: Values) {
  const translated = (language === "am" && amharic[text]) || text;
  return translated.replace(/\{(\w+)\}/g, (whole, name) =>
    String(values?.[name] ?? whole),
  );
}

export function useT() {
  const language = useLanguage();
  return (text: string, values?: Values) => translate(language, text, values);
}
