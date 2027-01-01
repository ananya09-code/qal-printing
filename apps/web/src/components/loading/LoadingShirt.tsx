import { useT } from "../../lib/language";
import { LoadingPage, Skeleton } from "./Skeleton";

export function LoadingShirt() {
  const t = useT();

  return (
    <LoadingPage
      text={t("Loading the shirt…")}
      className="lg:grid lg:grid-cols-[minmax(0,1fr)_420px]"
    >
      <Skeleton className="h-[62svh] min-h-90 rounded-none lg:h-[calc(100svh-76px)]" />
      <div className="space-y-6 px-5 pt-6 pb-7 md:px-10 lg:px-7">
        <Skeleton className="h-5 w-28" />
        <div className="space-y-3">
          <Skeleton className="h-9 w-4/5" />
          <Skeleton className="h-6 w-28" />
          <Skeleton className="h-5" />
          <Skeleton className="h-5 w-2/3" />
        </div>
        <div className="flex gap-2">
          {Array.from({ length: 5 }, (_, index) => (
            <Skeleton key={index} className="h-11.5 flex-1" />
          ))}
        </div>
        <Skeleton className="h-13" />
      </div>
    </LoadingPage>
  );
}
