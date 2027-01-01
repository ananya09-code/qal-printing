import { useT } from "../../lib/language";
import { LoadingPage, Skeleton } from "./Skeleton";

// For pages without their own gray shapes
export function LoadingAnyPage() {
  const t = useT();

  return (
    <LoadingPage text={t("Loading the page…")}>
      <Skeleton className="h-10 w-3/5 max-w-100 md:h-14" />
      <div className="max-w-140 space-y-3">
        <Skeleton className="h-5" />
        <Skeleton className="h-5" />
        <Skeleton className="h-5 w-2/3" />
      </div>
      <Skeleton className="h-60" />
    </LoadingPage>
  );
}
