import {
  type ErrorComponentProps,
  Link,
  useMatchRoute,
} from "@tanstack/react-router";
import { TriangleAlert, WifiOff } from "lucide-react";
import { useEffect } from "react";
import { NoAnswerError } from "../lib/api";
import { useT } from "../lib/language";
import { buttonStyles } from "./buttonStyles";

const buttonSize = "min-h-12.5 px-5.5";

// The browser could not get the code of the page. Each browser says it in its
// own way.
const isMissingCode = (error: unknown) =>
  error instanceof TypeError &&
  /dynamically imported|importing a module|load failed/i.test(error.message);

const reload = () => window.location.reload();

// Takes the place of a page that could not open
export function PageError({ error }: ErrorComponentProps) {
  const t = useT();
  const isForOwner = useMatchRoute()({ to: "/admin", fuzzy: true });
  const isInternet = error instanceof NoAnswerError || isMissingCode(error);
  const Icon = isInternet ? WifiOff : TriangleAlert;

  // It opens by itself when the internet is back.
  useEffect(() => {
    window.addEventListener("online", reload);
    return () => window.removeEventListener("online", reload);
  }, []);

  return (
    <div
      role="alert"
      className={`flex animate-rise-in flex-col items-start gap-5 py-16 md:py-24 ${isForOwner ? "" : "page-width"}`}
    >
      <span className="flex size-18 items-center justify-center rounded-full bg-charcoal text-error">
        <Icon aria-hidden="true" size={34} />
      </span>
      <h1 className="text-[34px] leading-[1.02] font-black font-stretch-expanded tracking-[-0.03em] text-balance uppercase md:text-[52px]">
        {t(isInternet ? "No internet" : "Something went wrong")}
      </h1>
      <p className="max-w-140 text-lg">
        {t(
          isInternet
            ? "We could not open this page. Check your internet. It opens by itself when the internet is back."
            : "This page could not open. Try again in a minute.",
        )}
      </p>
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={reload}
          className={`${buttonStyles.gold} ${buttonSize}`}
        >
          {t("Try again")}
        </button>
        <Link
          to={isForOwner ? "/admin" : "/"}
          className={`${buttonStyles.outline} ${buttonSize}`}
        >
          {t(isForOwner ? "Go to Today" : "Go home")}
        </Link>
      </div>
    </div>
  );
}
