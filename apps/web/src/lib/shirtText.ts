import { type Language, translate, useLanguage } from "./language";

type Named = { name: string; nameAm: string };
type Described = Named & {
  description: string;
  descriptionAm: string;
  category: string;
  categoryAm: string;
};

// The owner types a shirt in English, and in Amharic too if they want. Without
// their Amharic, it uses the one in lib/amharic/shirts.ts, or the English.
const pick = (language: Language, text: string, inAmharic: string) =>
  language === "am" ? inAmharic || translate(language, text) : text;

export const shirtNameIn = (language: Language, shirt: Named) =>
  pick(language, shirt.name, shirt.nameAm);

export function useShirtName() {
  const language = useLanguage();
  return (shirt: Named) => shirtNameIn(language, shirt);
}

export function useShirtDescription() {
  const language = useLanguage();
  return (shirt: Described) =>
    pick(language, shirt.description, shirt.descriptionAm);
}

export function useShirtCategory() {
  const language = useLanguage();
  return (shirt: Pick<Described, "category" | "categoryAm">) =>
    pick(language, shirt.category, shirt.categoryAm);
}
