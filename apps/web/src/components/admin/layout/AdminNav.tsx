import { Link } from "@tanstack/react-router";

// Add Orders, Offers and Settings here when their pages exist.
export function AdminNav() {
  return (
    <nav aria-label="Admin">
      <Link
        to="/admin/shirts"
        className="flex min-h-14 items-center px-2.5 font-semibold md:min-h-12.5 md:px-6"
        activeProps={{
          className:
            "max-md:shadow-[inset_0_-4px_0_var(--color-gold)] md:bg-gold md:text-ink",
        }}
      >
        Shirts
      </Link>
    </nav>
  );
}
