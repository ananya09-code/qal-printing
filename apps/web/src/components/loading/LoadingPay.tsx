import { useT } from "../../lib/language";
import { LoadingPage, Skeleton } from "./Skeleton";

export function LoadingPay() {
  const t = useT();

  return (
    <LoadingPage
      text={t("Loading your order…")}
      className="page-width max-w-140 space-y-8 py-10 md:py-16"
    >
      <div className="space-y-4">
        <Skeleton className="size-16 rounded-full" />
        <Skeleton className="h-10 w-4/5" />
        <Skeleton className="h-5 w-3/5" />
      </div>
      <Skeleton className="h-44" />
      <div className="space-y-3">
        <Skeleton className="h-6 w-2/3" />
        <Skeleton className="h-12.5" />
        <Skeleton className="h-13" />
      </div>
    </LoadingPage>
  );
}
