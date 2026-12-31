import { Outlet } from "@tanstack/react-router";
import { Logo } from "../../layout/Logo";
import { AdminNav } from "./AdminNav";

// A top bar on phones and a side bar on wider screens.
export function AdminLayout() {
  return (
    <div className="grid md:min-h-screen md:grid-cols-[208px_minmax(0,1fr)]">
      <aside className="flex flex-wrap items-center border-line bg-black px-5 md:sticky md:top-0 md:h-screen md:flex-col md:flex-nowrap md:overflow-y-auto md:items-stretch md:border-r md:px-0 md:py-6.5">
        <div className="shrink-0 md:mb-6.5 md:ml-6">
          <Logo height="h-5.5 md:h-7" />
        </div>
        <AdminNav />
      </aside>

      <main className="w-full max-w-290 space-y-6.5 px-5 pt-6 pb-14 md:space-y-8 md:px-11 md:pt-9 md:pb-16">
        <Outlet />
      </main>
    </div>
  );
}
