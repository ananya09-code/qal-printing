import type { OrderChange, OrderStatus } from "../../../lib/adminOrders";
import { formatPrice } from "../../../lib/formatPrice";
import { formatOrderNumber } from "../../../lib/orders";
import type { OrderChanger } from "./useOrderChange";

const statusTexts: Record<OrderStatus, string> = {
  placed: "is new again",
  printing: "is ready to print",
  ready: "is printed and ready to deliver",
  delivered: "is delivered",
  cancelled: "is cancelled",
};

// What happened, after the order's number
function describe(change: OrderChange) {
  if (change.status) return statusTexts[change.status] ?? "is changed";
  if (change.isPaid !== undefined) {
    return change.isPaid ? "is paid" : "is not paid";
  }
  if (change.isPaymentRefused !== undefined) {
    return change.isPaymentRefused
      ? "is marked as money not received"
      : "is back in payments to check";
  }
  if (change.isCallMissed !== undefined) {
    return change.isCallMissed
      ? "moved down the list. Try again later"
      : "is back where it was";
  }
  return change.deliveryFeeEtb === null || change.deliveryFeeEtb === undefined
    ? "has no delivery price now"
    : `has a delivery price of ${formatPrice(change.deliveryFeeEtb)}`;
}

// Says what the last button did, and takes it back after a wrong tap. It stays
// at the bottom of the screen, because the order has already left its list.
export function LastChange({ change }: { change: OrderChanger }) {
  const { variables, isSuccess, isError, error, isPending } = change;
  const order = variables?.order;

  return (
    <div role="status" className="sticky bottom-4 z-10">
      {order && (isSuccess || isError) && (
        <div className="flex flex-wrap items-center gap-x-5 rounded-md border border-field bg-charcoal px-4 py-1.5 shadow-lg shadow-black/50">
          {isError ? (
            <p className="py-2 font-semibold text-error">
              {formatOrderNumber(order.orderNumber)} did not change.{" "}
              {error.message}
            </p>
          ) : (
            <p className="py-2">
              <b>{formatOrderNumber(order.orderNumber)}</b>{" "}
              {describe(variables.change)}.
            </p>
          )}
          <div className="ml-auto flex gap-5 font-bold underline decoration-2 underline-offset-4">
            {isSuccess && (
              <button
                type="button"
                disabled={isPending}
                onClick={change.undo}
                className="min-h-11"
              >
                Undo
              </button>
            )}
            <button type="button" onClick={change.reset} className="min-h-11">
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
