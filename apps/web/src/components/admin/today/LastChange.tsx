import { formatOrderNumber } from "../../../lib/orders";
import type { TodayChange } from "./useTodayChange";

// Says what the last button did, and takes it back after a wrong tap. It stays
// at the bottom of the screen, because the order has already left its list.
export function LastChange({ change }: { change: TodayChange }) {
  const { variables, isSuccess, isError, error, isPending } = change;
  const order = variables?.order;
  const { status, isPaid, isPaymentRefused } = variables?.change ?? {};
  const newState =
    isPaymentRefused === undefined
      ? (status ?? (isPaid ? "paid" : "not paid"))
      : isPaymentRefused
        ? "marked as money not received"
        : "back in payments to check";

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
              <b>{formatOrderNumber(order.orderNumber)}</b> is now {newState}.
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
