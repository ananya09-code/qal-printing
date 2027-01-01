import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { accountOrdersQuery } from "../../lib/account";
import { useT } from "../../lib/language";
import { buttonStyles } from "../buttonStyles";
import { AccountHeading } from "./AccountHeading";
import { CustomerOrderCard } from "./CustomerOrderCard";

export function MyOrdersPage() {
  const { data: orders } = useSuspenseQuery(accountOrdersQuery);

  const t = useT();

  return (
    <main className="page-width space-y-7 pt-7 pb-16 lg:pt-10">
      <AccountHeading>{t("My orders")}</AccountHeading>
      {orders.length > 0 ? (
        <ul className="max-w-205">
          {orders.map((order) => (
            <CustomerOrderCard key={order.orderNumber} order={order} />
          ))}
        </ul>
      ) : (
        <div className="space-y-5">
          <p className="text-lg">{t("You have no orders yet.")}</p>
          <Link
            to="/shirts"
            className={`${buttonStyles.gold} min-h-12.5 px-5.5`}
          >
            {t("Go to the shop")}
          </Link>
        </div>
      )}
    </main>
  );
}
