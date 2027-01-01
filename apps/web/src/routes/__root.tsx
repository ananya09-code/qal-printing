import type { QueryClient } from "@tanstack/react-query";
import {
  createRootRouteWithContext,
  Outlet,
  useMatchRoute,
} from "@tanstack/react-router";
import { useEffect } from "react";
import { Footer } from "../components/layout/Footer";
import { Header } from "../components/layout/Header";
import { NoInternet } from "../components/layout/NoInternet";
import { PageProgress } from "../components/layout/PageProgress";
import { MessagePage } from "../components/MessagePage";
import { PageError } from "../components/PageError";
import { useLanguage, useT } from "../lib/language";
import { useShowPageTitle } from "../lib/pageTitle";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()(
  {
    component: RootLayout,
    notFoundComponent: PageNotFound,
    errorComponent: PageError,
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
  const isForOwner = Boolean(
    matchRoute({ to: "/admin", fuzzy: true }) ||
    matchRoute({ to: "/admin-sign-in" }),
  );

  return (
    <>
      <PageProgress />
      <NoInternet isForOwner={isForOwner} />
      {!isForOwner && <Header />}
      <Outlet />
      {!isForOwner && <Footer />}
    </>
  );
}

function PageNotFound() {
  const t = useT();
  return <MessagePage title={t("We could not find that page")} />;
}
