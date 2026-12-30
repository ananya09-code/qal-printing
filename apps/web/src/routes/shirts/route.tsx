import { createFileRoute, Outlet } from "@tanstack/react-router";

// The width and padding shared by every /shirts page.
export const Route = createFileRoute("/shirts")({ component: ShirtsLayout });

function ShirtsLayout() {
  return (
    <main className="mx-auto max-w-5xl p-4 py-10">
      <Outlet />
    </main>
  );
}
