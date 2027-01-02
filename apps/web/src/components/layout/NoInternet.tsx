import { Wifi, WifiOff } from "lucide-react";
import { useEffect, useState } from "react";
import { useT } from "../../lib/language";

const backMs = 3000;

// Says when the internet is gone, and for a moment that it is back
export function NoInternet({ isForOwner }: { isForOwner: boolean }) {
  const [state, setState] = useState<"online" | "offline" | "back">("online");
  const t = useT();

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const handleOffline = () => {
      clearTimeout(timer);
      setState("offline");
    };
    const handleOnline = () => {
      setState("back");
      timer = setTimeout(() => setState("online"), backMs);
    };
    if (!navigator.onLine) handleOffline();
    window.addEventListener("offline", handleOffline);
    window.addEventListener("online", handleOnline);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("online", handleOnline);
    };
  }, []);

  const isBack = state === "back";
  const Icon = isBack ? Wifi : WifiOff;

  return (
    <div role="status" className="sticky top-0 z-40 empty:hidden">
      {state !== "online" && (
        <p
          key={state}
          className={`flex animate-rise-in items-center justify-center gap-2.5 px-5 py-2.5 text-[15px] leading-snug font-bold ${isBack ? "always-dark bg-gold text-ink" : "bg-paper text-ink"}`}
        >
          <Icon aria-hidden="true" size={20} className="shrink-0" />
          {isBack
            ? t("You are back online.")
            : isForOwner
              ? t("No internet. You can't save anything until it is back.")
              : t("No internet. Your cart is safe on this device.")}
        </p>
      )}
    </div>
  );
}
