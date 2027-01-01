import type { QueryClient } from "@tanstack/react-query";
import {
  createRootRouteWithContext,
  type ErrorComponentProps,
  Outlet,
  useMatchRoute,
} from "@tanstack/react-router";
import { useEffect } from "react";
import { Footer } from "../components/layout/Footer";
import { Header } from "../components/layout/Header";
import { MessagePage } from "../components/MessagePage";
import { useLanguage, useT } from "../lib/language";
import { useShowPageTitle } from "../lib/pageTitle";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()(
  {
    component: RootLayout,
    notFoundComponent: PageNotFound,
    errorComponent: RootError,
  },
);

function RootLayout() {
  useShowPageTitle();
  const language = useLanguage();
  // Tells the browser and screen readers which language the page is in
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  // The owner's pages have their own menu.
  const matchRoute = useMatchRoute();
  const isForOwner =
    matchRoute({ to: "/admin", fuzzy: true }) ||
    matchRoute({ to: "/admin-sign-in" });
  if (isForOwner) return <Outlet />;

  return (
    <>
      <Header />
      <Outlet />
      <Footer />
    </>
  );
}

function PageNotFound() {
  const t = useT();
  return <MessagePage title={t("We could not find that page")} />;
}

function RootError({ error }: ErrorComponentProps) {
  const t = useT();
  return (
    <MessagePage title={t("Something went wrong")}>
      <p>{error instanceof Error ? t(error.message) : null}</p>
      <p className="text-muted">
        {t("Check your internet, then load the page again.")}
      </p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="min-h-11 font-bold underline hover:text-gold"
      >
        {t("Load it again")}
      </button>
    </MessagePage>
  );
}
