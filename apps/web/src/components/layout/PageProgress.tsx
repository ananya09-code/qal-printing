import { useRouterState } from "@tanstack/react-router";

// A thin gold line at the top while the next page is loading. It waits a moment,
// so fast pages don't flicker.
export function PageProgress() {
  const isLoading = useRouterState({ select: (state) => state.isLoading });
  if (!isLoading) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-1 origin-left animate-load-line bg-(--border-color-gold)"
    />
  );
}
