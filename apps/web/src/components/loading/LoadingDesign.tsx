import { useT } from "../../lib/language";
import { Spinner } from "../Spinner";
import { LoadingPage, Skeleton } from "./Skeleton";

// Big pictures can take a few seconds to open, so this one says so.
export function LoadingDesign() {
  const t = useT();

  return (
    <LoadingPage
      text={t("Opening your design…")}
      className="lg:grid lg:grid-cols-[minmax(0,1fr)_420px]"
    >
      <div className="relative">
        <Skeleton className="h-[62svh] min-h-90 rounded-none lg:h-[calc(100svh-76px)]" />
        <p
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center font-semibold"
        >
          <Spinner />
          {t("Opening your design…")}
        </p>
      </div>
      <div className="space-y-5 px-5 py-6 md:px-10 lg:px-7">
        <Skeleton className="h-12.5" />
        <Skeleton className="h-12.5" />
        <Skeleton className="h-28" />
        <Skeleton className="h-13" />
      </div>
    </LoadingPage>
  );
}
