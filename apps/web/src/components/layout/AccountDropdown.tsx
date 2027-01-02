import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useT } from "../../lib/language";
import { AccountLinks } from "./AccountLinks";

// Only on computers. On phones, the links are in the menu.
export function AccountDropdown() {
  const [open, setOpen] = useState(false);
  const t = useT();
  const boxRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: Event) => {
      if (!boxRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  return (
    <div ref={boxRef} className="relative max-md:hidden">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex min-h-11 items-center gap-1 font-semibold hover:text-gold"
      >
        {t("Account")}
        <ChevronDown
          size={18}
          aria-hidden="true"
          className={`transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div className="absolute top-full right-0 z-20 w-48 rounded-md border border-line bg-charcoal py-1.5 shadow-lg shadow-black/50 light:shadow-black/15">
          <AccountLinks
            className="flex min-h-11 items-center px-4 font-semibold hover:bg-ink-light"
            onClick={() => setOpen(false)}
          />
        </div>
      )}
    </div>
  );
}
