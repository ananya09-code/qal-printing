import { useMatches } from "@tanstack/react-router";
import { useEffect } from "react";
import { useLanguage, useT } from "./language";

// The name in the browser tab. Use it as the head of a route. It is translated
// like every other text, unless it comes with its own Amharic.
export const pageTitle = (title: string, titleAm?: string) => ({
  meta: [{ title, titleAm }],
});

// Writes the title of the open page into the tab. The last match is the page,
// and the ones before it are the layouts around it.
export function useShowPageTitle() {
  const t = useT();
  const language = useLanguage();
  const page = useMatches({
    select: (matches) =>
      matches
        .flatMap((match) => match.meta ?? [])
        .findLast((meta) => meta && "title" in meta),
  });
  const titleAm = page && "titleAm" in page ? page.titleAm : undefined;
  const fullTitle = page?.title
    ? t("{title}, Qal", {
        title: language === "am" && titleAm ? String(titleAm) : t(page.title),
      })
    : t("Qal Custom Printing");

  useEffect(() => {
    document.title = fullTitle;
  }, [fullTitle]);
}
