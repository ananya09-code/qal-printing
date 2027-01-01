import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRouter, RouterProvider } from "@tanstack/react-router";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { LoadingAnyPage } from "./components/loading/LoadingAnyPage";
import { PageError } from "./components/PageError";
import { routeTree } from "./routeTree.gen";
import "./styles.css";

const queryClient = new QueryClient({
  defaultOptions: {
    // "Always" asks the shop without internet too. That fails and shows a
    // message, where the default waits without a word.
    queries: {
      staleTime: 30_000,
      networkMode: "always",
      refetchOnReconnect: true,
    },
    mutations: { networkMode: "always" },
  },
});

const router = createRouter({
  routeTree,
  context: { queryClient },
  defaultPreload: "intent",
  // Gray shapes after a third of a second. Then long enough to not flicker.
  defaultPendingMs: 300,
  defaultPendingMinMs: 400,
  defaultPendingComponent: LoadingAnyPage,
  // Keeps the menu on the screen, which the root's own error page can't do
  defaultErrorComponent: PageError,
  // React Query owns caching, so the router always asks it for data.
  defaultPreloadStaleTime: 0,
  scrollRestoration: true,
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

const root = document.getElementById("root");
if (!root) throw new Error("Missing #root element");

createRoot(root).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
);
