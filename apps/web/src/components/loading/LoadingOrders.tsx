import { useT } from "../../lib/language";
import { LoadingPage, Skeleton } from "./Skeleton";

export function LoadingOrders() {
  const t = useT();

  return (
    <LoadingPage text={t("Loading your orders…")}>
      <Skeleton className="h-9 w-52" />
      <div className="max-w-205">
        {[1, 2].map((order) => (
          <div key={order} className="space-y-5 border-t border-line py-6">
            <div className="flex justify-between">
              <Skeleton className="h-6 w-28" />
              <Skeleton className="h-6 w-24" />
            </div>
            <Skeleton className="h-12" />
            <div className="flex items-center gap-4">
              <Skeleton className="aspect-5/6 w-18 shrink-0" />
              <div className="flex-1 space-y-2.5">
                <Skeleton className="h-5 w-3/5" />
                <Skeleton className="h-5 w-2/5" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </LoadingPage>
  );
}
