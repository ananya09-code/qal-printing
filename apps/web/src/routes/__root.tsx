import type { QueryClient } from "@tanstack/react-query";
import {
  createRootRouteWithContext,
  type ErrorComponentProps,
  Outlet,
  useMatchRoute,
} from "@tanstack/react-router";
import { Footer } from "../components/layout/Footer";
import { Header } from "../components/layout/Header";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()(
  {
    component: RootLayout,
    notFoundComponent: PageNotFound,
    errorComponent: RootError,
  },
);

function RootLayout() {
  // The owner's pages have their own menu.
  const matchRoute = useMatchRoute();
  if (matchRoute({ to: "/admin", fuzzy: true })) return <Outlet />;

  return (
    <>
      <Header />
      <Outlet />
      <Footer />
    </>
  );
}

function PageNotFound() {
  return (
    <main className="mx-auto max-w-5xl p-4 py-10">
      <p>We could not find that page.</p>
    </main>
  );
}

function RootError({ error }: ErrorComponentProps) {
  return (
    <main className="mx-auto max-w-5xl p-4 py-10">
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <p className="mt-2 text-neutral-400">
        {error instanceof Error ? error.message : "Unknown error"}
      </p>
    </main>
  );
}
