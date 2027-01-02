import {
  type AdminOrder,
  findBalance,
  isOpenPayment,
  markPaid,
  markUnpaid,
  type OrderChange,
  type OrderStatus,
  orderStatuses,
  refusePayments,
  reopenPayments,
} from "../../../lib/adminOrders";
import { useFormatOrderNumber } from "../../../lib/orders";
import { buttonStyles } from "../../buttonStyles";
import { ChoiceButtons } from "../../create/ChoiceButtons";
import { useAsk } from "../../useAsk";
import { MoneyButton } from "./MoneyButton";
import { NextStepButton } from "./NextStepButton";
import type { OrderChanger } from "./useOrderChange";
import { useT } from "../../../lib/language";

type OrderProgressProps = { order: AdminOrder; change: OrderChanger };

const smallButton = "min-h-11 px-4 text-[15px]";

// The next step is one button. Any other status is under "Change status", so a
// wrong tap is easy to fix but hard to make.
export function OrderProgress({ order, change }: OrderProgressProps) {
  const formatOrderNumber = useFormatOrderNumber();
  const t = useT();
  const { ask, askDialog } = useAsk();
  const hasOpen = order.payments.some(isOpenPayment);
  const hasRefused = order.payments.some((payment) => payment.isRefused);
  // After a change, a paid order can have money missing, or too much.
  const isExactlyPaid = order.isPaid && findBalance(order).tooMuchEtb === 0;
  const orderNumber = formatOrderNumber(order.orderNumber);
  const send = (changes: OrderChange) =>
    change.mutate({ order, change: changes });

  async function chooseStatus(status: OrderStatus) {
    if (status === order.status) return;
    const isSure =
      status !== "cancelled" ||
      (await ask({
        title: t("Cancel {order}?", { order: orderNumber }),
        text: t('{name} sees "This order was cancelled" in My orders.', {
          name: order.customerName,
        }),
        yes: t("Cancel the order"),
        no: t("Keep it"),
        isDanger: true,
      }));
    if (isSure) send({ status });
  }

  return (
    <fieldset disabled={change.isPending} className="space-y-4">
      <legend className="sr-only">{orderNumber}</legend>
      <div className="flex flex-wrap gap-2.5">
        <NextStepButton order={order} change={change} />
        <button
          type="button"
          onClick={() =>
            send(isExactlyPaid ? markUnpaid(order) : markPaid(order))
          }
          className={`${buttonStyles.outline} ${smallButton}`}
        >
          {isExactlyPaid
            ? t("Mark as not paid")
            : order.isPaid
              ? t("I gave it back")
              : t("Mark as paid")}
        </button>
        <MoneyButton order={order} change={change} />
        {(hasOpen || hasRefused) && !order.isPaid && (
          <button
            type="button"
            onClick={() =>
              send(hasOpen ? refusePayments(order) : reopenPayments(order))
            }
            className={`${buttonStyles.outline} ${smallButton}`}
          >
            {hasOpen ? t("I didn't get it") : t("Check it again")}
          </button>
        )}
      </div>
      <details>
        <summary className="flex min-h-11 w-fit cursor-pointer items-center font-bold underline decoration-2 underline-offset-4">
          {t("Change status")}
        </summary>
        <div className="pt-2">
          <ChoiceButtons
            label={t("Status")}
            options={orderStatuses}
            chosen={order.status}
            format={t}
            onChoose={chooseStatus}
          />
        </div>
      </details>
      {askDialog}
    </fieldset>
  );
}
