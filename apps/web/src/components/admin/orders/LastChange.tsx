import {
  type AdminOrder,
  findBalance,
  type OrderChange,
  type OrderStatus,
} from "../../../lib/adminOrders";
import { useFormatPrice } from "../../../lib/formatPrice";
import { useFormatOrderNumber } from "../../../lib/orders";
import { DrawnCheck } from "../../DrawnCheck";
import { ErrorText } from "../../ErrorText";
import type { OrderChanger } from "./useOrderChange";
import { useT, useErrorText } from "../../../lib/language";

const statusTexts: Record<OrderStatus, string> = {
  placed: "{order} is new again.",
  printing: "{order} is ready to print.",
  ready: "{order} is printed and ready to deliver.",
  delivered: "{order} is delivered.",
  cancelled: "{order} is cancelled.",
};

// What happened to the order
function describe(change: OrderChange, order: AdminOrder) {
  if (change.status) return statusTexts[change.status];
  if (change.paidEtb !== undefined) {
    if (change.paidEtb === 0) return "{order} is not paid.";
    return findBalance({ ...order, paidEtb: change.paidEtb }).leftEtb === 0
      ? "{order} is paid."
      : "{order}: you have {paid}, {left} is missing.";
  }
  if (change.payments) {
    return change.payments[0]?.state === "refused"
      ? "{order} is marked as money not received."
      : "{order} is back in payments to check.";
  }
  if (change.isCallMissed !== undefined) {
    return change.isCallMissed
      ? "{order} moved down the list. Try again later."
      : "{order} is back where it was.";
  }
  return change.deliveryFeeEtb === null || change.deliveryFeeEtb === undefined
    ? "{order} has no delivery price now."
    : "{order} has a delivery price of {price}.";
}

// Says what the last button did, and takes it back after a wrong tap. It stays
// at the bottom of the screen, because the order has already left its list.
export function LastChange({ change }: { change: OrderChanger }) {
  const formatPrice = useFormatPrice();
  const errorText = useErrorText();
  const formatOrderNumber = useFormatOrderNumber();
  const t = useT();
  const { variables, isSuccess, isError, error, isPending } = change;
  const order = variables?.order;
  const paidEtb = variables?.change.paidEtb ?? 0;

  return (
    <div role="status" className="sticky bottom-4 z-10">
      {order && (isSuccess || isError) && (
        <div
          // Comes up again for every change
          key={change.submittedAt}
          className="flex animate-rise-in flex-wrap items-center gap-x-5 rounded-md border border-field bg-charcoal px-4 py-1.5 shadow-lg shadow-black/50 light:shadow-black/15"
        >
          {isError ? (
            <div className="py-2">
              <ErrorText>
                {t("{order} did not change.", {
                  order: formatOrderNumber(order.orderNumber),
                })}{" "}
                {errorText(error)}
              </ErrorText>
            </div>
          ) : (
            <p className="flex items-center gap-2 py-2">
              <DrawnCheck className="size-5.5" />
              <span>
                {t(describe(variables.change, order), {
                  order: formatOrderNumber(order.orderNumber),
                  price: formatPrice(variables.change.deliveryFeeEtb ?? 0),
                  paid: formatPrice(paidEtb),
                  left: formatPrice(
                    order ? findBalance({ ...order, paidEtb }).leftEtb : 0,
                  ),
                })}
              </span>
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
                {t("Undo")}
              </button>
            )}
            <button type="button" onClick={change.reset} className="min-h-11">
              {t("Close")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
