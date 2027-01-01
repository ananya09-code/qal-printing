import { useT } from "../../lib/language";
import { LoadingPage, Skeleton } from "./Skeleton";

export function LoadingCart() {
  const t = useT();

  return (
    <LoadingPage
      text={t("Loading your cart…")}
      className="page-width grid gap-10 pt-7 pb-16 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-14 lg:pt-10"
    >
      <div>
        <Skeleton className="mb-5 h-8 w-44" />
        {[1, 2].map((line) => (
          <div
            key={line}
            className="grid grid-cols-[96px_minmax(0,1fr)] gap-4 border-t border-line py-5 md:grid-cols-[150px_minmax(0,1fr)] md:gap-6"
          >
            <Skeleton className="aspect-5/6" />
            <div className="space-y-3">
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-5 w-1/3" />
              <Skeleton className="h-11 w-36" />
            </div>
          </div>
        ))}
      </div>
      <div className="space-y-5">
        <Skeleton className="h-7 w-32" />
        <Skeleton className="h-24" />
        <Skeleton className="h-32" />
        <Skeleton className="h-13" />
      </div>
    </LoadingPage>
  );
}
