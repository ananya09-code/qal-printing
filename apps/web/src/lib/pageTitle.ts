import { useMatches } from "@tanstack/react-router";
import { useEffect } from "react";

// The name in the browser tab. Use it as the head of a route.
export const pageTitle = (title: string) => ({
  meta: [{ title: `${title}, Qal` }],
});

// Writes the title of the open page into the tab. The last match is the page,
// and the ones before it are the layouts around it.
export function useShowPageTitle() {
  const title = useMatches({
    select: (matches) =>
      matches
        .flatMap((match) => match.meta ?? [])
        .findLast((meta) => meta && "title" in meta)?.title,
  });

  useEffect(() => {
    document.title = title ?? "Qal Custom Printing";
  }, [title]);
}
