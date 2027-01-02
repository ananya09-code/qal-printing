import { Link, type LinkProps, useLocation } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import { ModeSwitch } from "../../mode/ModeSwitch";
import { SignOutButton } from "./SignOutButton";
import { useT } from "../../../lib/language";
import { LanguageSwitch } from "../../language/LanguageSwitch";

type Page = { to: LinkProps["to"]; label: string };

const dailyPages: Page[] = [
  { to: "/admin", label: "Today" },
  { to: "/admin/orders", label: "Orders" },
  { to: "/admin/shirts", label: "Shirts" },
];
const otherPages: Page[] = [
  { to: "/admin/sales", label: "Sales" },
  { to: "/admin/prices", label: "Prices" },
  { to: "/admin/sizes", label: "Print sizes" },
  { to: "/admin/customers", label: "Customers" },
  { to: "/admin/settings", label: "Settings" },
];

const activeOnPhone = "max-md:shadow-[inset_0_-4px_0_var(--border-color-gold)]";

function PageLink({ page, onClick }: { page: Page; onClick: () => void }) {
  const t = useT();
  return (
    <Link
      to={page.to}
      // Every admin page starts with /admin, so Today only fits exactly.
      activeOptions={{ exact: page.to === "/admin" }}
      onClick={onClick}
      className="flex min-h-14 items-center px-2 font-semibold md:min-h-12.5 md:px-6"
      activeProps={{
        className: `${activeOnPhone} md:always-dark md:bg-gold md:text-ink`,
      }}
    >
      {t(page.label)}
    </Link>
  );
}

// Phones show the daily pages, and the rest under More. Wider screens show all.
export function AdminNav() {
  const t = useT();
  const [isMoreOpen, setIsMoreOpen] = useState(false);
  const { pathname } = useLocation();
  const isOnOtherPage = otherPages.some(({ to }) => to === pathname);
  const close = () => setIsMoreOpen(false);

  return (
    <nav aria-label={t("Admin")} className="contents">
      <div className="ml-auto flex max-md:-mr-2 md:ml-0 md:flex-col">
        {dailyPages.map((page) => (
          <PageLink key={page.to} page={page} onClick={close} />
        ))}
        <button
          type="button"
          aria-expanded={isMoreOpen}
          aria-controls="more-admin-pages"
          onClick={() => setIsMoreOpen(!isMoreOpen)}
          className={`flex min-h-14 items-center gap-1 px-2 font-semibold md:hidden ${isOnOtherPage ? activeOnPhone : ""}`}
        >
          {t("More")}
          <ChevronDown
            aria-hidden="true"
            className={`size-4 transition-transform ${isMoreOpen ? "rotate-180" : ""}`}
          />
        </button>
      </div>

      <div
        id="more-admin-pages"
        className={`flex-col max-md:-mx-2 max-md:w-[calc(100%+1rem)] max-md:shrink-0 max-md:border-t max-md:border-line max-md:pb-3 md:flex md:flex-1 ${isMoreOpen ? "flex" : "hidden"}`}
      >
        {otherPages.map((page) => (
          <PageLink key={page.to} page={page} onClick={close} />
        ))}
        <div className="flex flex-wrap max-md:gap-x-6 max-md:px-2 md:flex-nowrap md:mt-auto md:ml-6 md:flex-col md:items-start">
          <LanguageSwitch hasText />
          <ModeSwitch hasText />
          <SignOutButton />
          <Link
            to="/shirts"
            className="flex min-h-11 items-center text-sm font-bold underline decoration-2 underline-offset-4"
          >
            {t("View the shop")}
          </Link>
        </div>
      </div>
    </nav>
  );
}
