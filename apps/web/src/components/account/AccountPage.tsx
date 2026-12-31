import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import {
  accountOrdersQuery,
  accountQuery,
  formatPhone,
} from "../../lib/account";
import { buttonStyles } from "../buttonStyles";
import { AgeQuestion } from "./AgeQuestion";
import { CustomerOrderCard } from "./CustomerOrderCard";
import { SignOutButton } from "./SignOutButton";

export function AccountPage() {
  const { data: account } = useSuspenseQuery(accountQuery);
  const { data: orders } = useSuspenseQuery(accountOrdersQuery);

  return (
    <main className="page-width space-y-7 pt-7 pb-16 lg:pt-10">
      <header>
        <div className="flex flex-wrap items-center justify-between gap-x-4">
          <h1 className="text-[32px] leading-[1.02] font-black font-stretch-expanded tracking-[-0.03em] uppercase">
            My account
          </h1>
          <SignOutButton />
        </div>
        {account && (
          <p className="text-muted">
            Orders with the phone number {formatPhone(account.phone)}
          </p>
        )}
      </header>

      {account?.askAge && <AgeQuestion />}

      {orders.length > 0 ? (
        <ul className="max-w-205">
          {orders.map((order) => (
            <CustomerOrderCard key={order.orderNumber} order={order} />
          ))}
        </ul>
      ) : (
        <div className="max-w-140 space-y-5">
          <p className="text-lg">
            There are no orders with this number yet. If you ordered with
            another number, sign out and use that one.
          </p>
          <Link
            to="/shirts"
            className={`${buttonStyles.gold} min-h-12.5 px-5.5`}
          >
            Go to the shop
          </Link>
        </div>
      )}
    </main>
  );
}
