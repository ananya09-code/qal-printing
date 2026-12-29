import type { QueryClient } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import {
  createRootRouteWithContext,
  type ErrorComponentProps,
  Link,
  Outlet,
} from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()(
  {
    component: RootLayout,
    notFoundComponent: () => <p>We could not find that page.</p>,
    errorComponent: RootError,
  },
);

function RootLayout() {
  return (
    <>
      <header className="border-b border-neutral-800">
        <nav className="mx-auto flex max-w-5xl items-center gap-6 p-4">
          <Link to="/" className="text-xl font-black tracking-tight">
            QAL
          </Link>
          <Link to="/shirts" activeProps={{ className: "underline" }}>
            Shirts
          </Link>
        </nav>
      </header>
      <main className="mx-auto max-w-5xl p-4 py-10">
        <Outlet />
      </main>
      <TanStackRouterDevtools position="bottom-left" />
      <ReactQueryDevtools buttonPosition="bottom-right" />
    </>
  );
}

function RootError({ error }: ErrorComponentProps) {
  return (
    <main className="mx-auto max-w-5xl p-4 py-10">
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <p className="mt-2 text-neutral-400">{error instanceof Error ? error.message : "Unknown error"}</p>
    </main>
  );
}
