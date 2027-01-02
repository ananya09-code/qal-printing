import { Languages } from "lucide-react";
import { setLanguage, useLanguage } from "../../lib/language";

// The button names the other language, in that language.
export function LanguageSwitch({ hasText = false }: { hasText?: boolean }) {
  const isAmharic = useLanguage() === "am";

  return (
    <button
      type="button"
      lang={isAmharic ? "en" : "am"}
      onClick={() => setLanguage(isAmharic ? "en" : "am")}
      className={`flex min-h-11 items-center gap-1.5 font-semibold hover:text-gold ${hasText ? "text-sm" : ""}`}
    >
      <Languages size={hasText ? 18 : 20} aria-hidden="true" />
      {isAmharic ? "English" : "አማርኛ"}
    </button>
  );
}
