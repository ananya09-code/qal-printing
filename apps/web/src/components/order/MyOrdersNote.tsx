import { Link } from "@tanstack/react-router";
import { useT } from "../../lib/language";
import { buttonStyles } from "../buttonStyles";

// Shown after an order is sent
export function MyOrdersNote() {
  const t = useT();

  return (
    <section className="max-w-140 space-y-3 border-t border-line pt-6">
      <h2 className="text-xl font-extrabold">{t("Track your order")}</h2>
      <p className="text-muted">
        {t("See how it is going in My orders, under Account in the menu.")}
      </p>
      <Link
        to="/account"
        className={`${buttonStyles.outline} min-h-12.5 px-5.5`}
      >
        {t("My orders")}
      </Link>
    </section>
  );
}
