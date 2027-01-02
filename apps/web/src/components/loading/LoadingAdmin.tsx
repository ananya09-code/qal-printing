import { Skeleton } from "./Skeleton";
import { useT } from "../../lib/language";

// The owner's pages are mostly lists, so they all wait with the same shapes.
export function LoadingAdmin() {
  const t = useT();
  return (
    <div className="space-y-8">
      <p role="status" className="sr-only">
        {t("Loading the page…")}
      </p>
      <Skeleton className="h-9 w-56 max-w-full" />
      <div>
        {Array.from({ length: 5 }, (_, index) => (
          <div
            key={index}
            className="flex items-center gap-4 border-t border-line py-4"
          >
            <Skeleton className="h-13 w-20 shrink-0" />
            <div className="flex-1 space-y-2.5">
              <Skeleton className="h-5 w-1/2" />
              <Skeleton className="h-4 w-1/3" />
            </div>
            <Skeleton className="h-6 w-20 shrink-0" />
          </div>
        ))}
      </div>
    </div>
  );
}
