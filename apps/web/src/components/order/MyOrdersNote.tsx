import { Link } from "@tanstack/react-router";
import { buttonStyles } from "../buttonStyles";

// Shown after an order is sent
export function MyOrdersNote() {
  return (
    <section className="max-w-140 space-y-3 border-t border-line pt-6">
      <h2 className="text-xl font-extrabold">Track your order</h2>
      <p className="text-muted">
        See how it is going in My orders, under Account in the menu.
      </p>
      <Link
        to="/account"
        className={`${buttonStyles.outline} min-h-12.5 px-5.5`}
      >
        My orders
      </Link>
    </section>
  );
}
