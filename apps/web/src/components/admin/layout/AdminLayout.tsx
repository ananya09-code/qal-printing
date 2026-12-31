import { Link, Outlet } from "@tanstack/react-router";
import { Logo } from "../../layout/Logo";
import { AdminNav } from "./AdminNav";
import { SignOutButton } from "./SignOutButton";

// A top bar on phones and a side bar on wider screens.
export function AdminLayout() {
  return (
    <div className="grid md:min-h-screen md:grid-cols-[208px_minmax(0,1fr)]">
      <aside className="flex flex-wrap items-center gap-x-4 border-line bg-black px-5 md:flex-col md:flex-nowrap md:items-stretch md:gap-6.5 md:border-r md:px-0 md:py-6.5">
        <div className="shrink-0 md:ml-6">
          <Logo height="h-5.5 md:h-7" />
        </div>
        <AdminNav />

        <div className="ml-auto flex min-h-14 items-center md:mt-auto md:ml-6 md:flex-col md:items-start">
          <SignOutButton />
          <Link
            to="/shirts"
            className="hidden min-h-11 items-center text-sm font-bold underline decoration-2 underline-offset-4 md:flex"
          >
            View the shop
          </Link>
        </div>
      </aside>

      <main className="w-full max-w-290 space-y-6.5 px-5 pt-6 pb-14 md:space-y-8 md:px-11 md:pt-9 md:pb-16">
        <Outlet />
      </main>
    </div>
  );
}
