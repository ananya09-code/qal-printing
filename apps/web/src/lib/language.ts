import { useSyncExternalStore } from "react";
import { amharic } from "./amharic";
import { serverTexts } from "./amharic/server";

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

export type Values = Record<string, string | number>;
export type Translate = (text: string, values?: Values) => string;

const fillIn = (text: string, values?: Values) =>
  text.replace(/\{(\w+)\}/g, (whole, name) => String(values?.[name] ?? whole));

// The shop's server answers in English, sometimes with a name or a number in the
// sentence. This finds the sentence and puts the same words into the Amharic one.
const serverPatterns = Object.entries(serverTexts).map(
  ([text, translated]) => ({
    translated,
    names: [...text.matchAll(/\{(\w+)\}/g)].map(([, name]) => name!),
    pattern: new RegExp(
      `^${text
        .split(/\{\w+\}/)
        .map((part) => part.replace(/[.?()]/g, "\\$&"))
        .join("(.+)")}$`,
    ),
  }),
);

function translateServerText(text: string) {
  for (const { pattern, names, translated } of serverPatterns) {
    const found = pattern.exec(text);
    if (!found) continue;
    const words = names.map((name, index) => {
      const word = found[index + 1]!;
      return [name, amharic[word] ?? word];
    });
    return fillIn(translated, Object.fromEntries(words));
  }
}

// Translates a sentence. The English sentence is the key, so a sentence that is
// not in lib/amharic yet shows in English, and the browser's console names it
// while you work on the site. {name} is filled in from the values.
export function translate(language: Language, text: string, values?: Values) {
  if (language === "en") return fillIn(text, values);
  const translated = amharic[text] ?? translateServerText(text);
  if (!translated && import.meta.env.DEV && /[a-z]{2}/i.test(text)) {
    console.warn("No Amharic for:", text);
  }
  return fillIn(translated ?? text, values);
}

// For what went wrong. An error the site doesn't know, such as one from the
// browser itself, is only in English, so the customer reads a plain one instead.
export function useErrorText() {
  const language = useLanguage();
  return ({ message }: Error) =>
    language === "en" || amharic[message] || translateServerText(message)
      ? translate(language, message)
      : translate(language, "Something went wrong. Please try again.");
}

export function useT(): Translate {
  const language = useLanguage();
  return (text, values) => translate(language, text, values);
}
