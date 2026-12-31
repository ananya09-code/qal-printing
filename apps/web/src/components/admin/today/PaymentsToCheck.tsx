import type { AdminOrder } from "../../../lib/adminOrders";
import { buttonStyles } from "../../buttonStyles";
import { OrderPayment } from "../orders/OrderPayment";
import { CallButton } from "./CallButton";
import { TodayOrder } from "./TodayOrder";

type PaymentsToCheckProps = {
  orders: AdminOrder[];
  now: number;
  onPaid: (order: AdminOrder) => void;
  onRefused: (order: AdminOrder) => void;
};

// Customers who sent a transaction number that wasn't confirmed by itself.
// Every one is shown, because money is waiting. When the owner says the money
// didn't come, it leaves this list until the customer sends something new.
export function PaymentsToCheck(props: PaymentsToCheckProps) {
  const { orders, now, onPaid, onRefused } = props;
  const toCheck = orders.filter(
    ({ status, isPaid, payment }) =>
      payment?.problem &&
      !payment.isRefused &&
      !isPaid &&
      status !== "cancelled",
  );
  if (toCheck.length === 0) return null;

  return (
    <section className="rounded-md border-2 border-error px-4 pt-4 md:px-6 md:pt-5">
      <h2 className="pb-1 text-xl font-extrabold text-error">
        {toCheck.length === 1
          ? "1 payment to check"
          : `${toCheck.length} payments to check`}
      </h2>
      <ul className="gap-x-9 *:last:border-b-0 lg:grid lg:*:border-b-0 lg:grid-cols-2">
        {toCheck.map((order) => (
          <TodayOrder
            key={order.id}
            order={order}
            now={now}
            buttons={
              <>
                <CallButton order={order} />
                <button
                  type="button"
                  onClick={() => onPaid(order)}
                  className={`${buttonStyles.gold} min-h-11 px-4 text-[15px]`}
                >
                  Mark as paid
                </button>
                <button
                  type="button"
                  onClick={() => onRefused(order)}
                  className={`${buttonStyles.outline} min-h-11 px-4 text-[15px]`}
                >
                  I didn't get it
                </button>
              </>
            }
          >
            {order.payment && (
              <OrderPayment order={order} payment={order.payment} />
            )}
          </TodayOrder>
        ))}
      </ul>
    </section>
  );
}
