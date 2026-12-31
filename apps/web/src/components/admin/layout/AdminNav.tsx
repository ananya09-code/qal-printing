import { Link, type LinkProps } from "@tanstack/react-router";

// Add Offers and Settings here when their pages exist.
const pages: { to: LinkProps["to"]; label: string }[] = [
  { to: "/admin/orders", label: "Orders" },
  { to: "/admin/sales", label: "Sales" },
  { to: "/admin/shirts", label: "Shirts" },
  { to: "/admin/prices", label: "Prices" },
  { to: "/admin/sizes", label: "Sizes" },
  { to: "/admin/customers", label: "Customers" },
];

export function AdminNav() {
  return (
    <nav aria-label="Admin" className="flex max-md:order-last max-md:-mx-2.5 max-md:w-0 max-md:min-w-full max-md:overflow-x-auto md:flex-col">
      {pages.map((page) => (
        <Link
          key={page.to}
          to={page.to}
          className="flex min-h-14 items-center px-2.5 font-semibold md:min-h-12.5 md:px-6"
          activeProps={{
            className:
              "max-md:shadow-[inset_0_-4px_0_var(--color-gold)] md:bg-gold md:text-ink",
          }}
        >
          {page.label}
        </Link>
      ))}
    </nav>
  );
}
