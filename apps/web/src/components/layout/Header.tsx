import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { countShirts, useCart } from "../../lib/cart";
import { useT } from "../../lib/language";
import { LanguageSwitch } from "../language/LanguageSwitch";
import { ModeSwitch } from "../mode/ModeSwitch";
import { AccountDropdown } from "./AccountDropdown";
import { AccountLinks } from "./AccountLinks";
import { Logo } from "./Logo";

const linkStyle = "flex min-h-11 items-center font-semibold hover:text-gold";
const menuStyle = "flex min-h-13 items-center text-[22px] font-bold";

// The bag from the design, so it matches the picture exactly.
function BagIcon() {
  return (
    <svg
      aria-hidden="true"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2" />
    </svg>
  );
}

// The number jumps when a shirt is added.
function CartCount({ count }: { count: number }) {
  const [last, setLast] = useState({ count, isMore: false });
  if (last.count !== count) setLast({ count, isMore: count > last.count });
  if (count === 0) return null;

  return (
    <span
      key={count}
      className={`inline-block ${last.isMore ? "animate-bump" : ""}`}
    >
      {count}
    </span>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const t = useT();
  const cartCount = countShirts(useCart());

  return (
    <header
      className={`bg-ink text-paper ${open ? "max-md:border-b max-md:border-line" : ""}`}
    >
      <div className="page-width flex h-16 items-center gap-5 md:h-19">
        <Link to="/" aria-label={t("Qal, home")} onClick={close}>
          <Logo />
        </Link>

        <nav aria-label={t("Main")} className="ml-3 hidden gap-7 md:flex">
          <Link
            to="/shirts"
            className={linkStyle}
            activeProps={{
              className: "shadow-[inset_0_-3px_0_var(--border-color-gold)]",
            }}
          >
            {t("Shop")}
          </Link>
          <Link
            to="/create"
            className={linkStyle}
            activeProps={{
              className: "shadow-[inset_0_-3px_0_var(--border-color-gold)]",
            }}
          >
            {t("Create")}
          </Link>
          <Link
            to="/about"
            className={linkStyle}
            activeProps={{
              className: "shadow-[inset_0_-3px_0_var(--border-color-gold)]",
            }}
          >
            {t("About")}
          </Link>
        </nav>

        <div className="ml-auto flex items-center gap-4.5">
          <LanguageSwitch />
          <ModeSwitch />
          <AccountDropdown />
          <Link
            to="/cart"
            onClick={close}
            aria-label={t("Cart, {count} shirts", { count: cartCount })}
            className={`${linkStyle} gap-1.5`}
          >
            <BagIcon />
            <CartCount count={cartCount} />
          </Link>
          <button
            type="button"
            className="-mr-2.5 flex size-11 cursor-pointer items-center justify-center md:hidden"
            aria-label={t(open ? "Close menu" : "Menu")}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {open && (
        <nav aria-label={t("Menu")} className="px-5 pt-1 pb-5 md:hidden">
          <Link to="/shirts" className={menuStyle} onClick={close}>
            {t("Shop")}
          </Link>
          <Link to="/create" className={menuStyle} onClick={close}>
            {t("Create")}
          </Link>
          <Link to="/about" className={menuStyle} onClick={close}>
            {t("About")}
          </Link>
          <div className="mt-3 border-t border-line pt-3">
            <p className="text-sm font-semibold text-muted">{t("Account")}</p>
            <AccountLinks className={menuStyle} onClick={close} />
          </div>
        </nav>
      )}
    </header>
  );
}
