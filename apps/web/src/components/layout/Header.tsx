import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { accountQuery } from "../../lib/account";
import { countShirts, useCart } from "../../lib/cart";
import { InfoLinks } from "./InfoLinks";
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

export function Header() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const { data: account } = useQuery(accountQuery);
  const cartCount = countShirts(useCart());

  return (
    <header
      className={`bg-ink text-paper ${open ? "max-md:border-b max-md:border-white/15" : ""}`}
    >
      <div className="page-width flex h-16 items-center gap-5 md:h-19">
        <Link to="/" aria-label="Qal, home" onClick={close}>
          <Logo />
        </Link>

        <nav aria-label="Main" className="ml-3 hidden gap-5 md:flex lg:gap-7">
          <Link
            to="/shirts"
            className={linkStyle}
            activeProps={{
              className: "shadow-[inset_0_-3px_0_var(--color-gold)]",
            }}
          >
            Shop
          </Link>
          <Link
            to="/create"
            className={linkStyle}
            activeProps={{
              className: "shadow-[inset_0_-3px_0_var(--color-gold)]",
            }}
          >
            Create
          </Link>
          <Link
            to="/account"
            className={linkStyle}
            activeProps={{
              className: "shadow-[inset_0_-3px_0_var(--color-gold)]",
            }}
          >
            Track order
          </Link>
          <InfoLinks className={linkStyle} />
        </nav>

        <div className="ml-auto flex items-center gap-4.5">
          <Link
            to={account ? "/account" : "/sign-in"}
            className={`${linkStyle} max-md:hidden`}
          >
            {account ? "My account" : "Sign in"}
          </Link>
          <Link
            to="/cart"
            onClick={close}
            aria-label={`Cart, ${cartCount} ${cartCount === 1 ? "shirt" : "shirts"}`}
            className={`${linkStyle} gap-1.5`}
          >
            <BagIcon />
            {cartCount > 0 && cartCount}
          </Link>
          <button
            type="button"
            className="-mr-2.5 flex size-11 cursor-pointer items-center justify-center md:hidden"
            aria-label={open ? "Close menu" : "Menu"}
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {open && (
        <nav aria-label="Menu" className="px-5 pt-1 pb-5 md:hidden">
          <Link to="/shirts" className={menuStyle} onClick={close}>
            Shop
          </Link>
          <Link to="/create" className={menuStyle} onClick={close}>
            Create
          </Link>
          <Link to="/account" className={menuStyle} onClick={close}>
            Track order
          </Link>
          <InfoLinks className={menuStyle} onClick={close} />
          <Link
            to={account ? "/account" : "/sign-in"}
            className={menuStyle}
            onClick={close}
          >
            {account ? "My account" : "Sign in"}
          </Link>
        </nav>
      )}
    </header>
  );
}
