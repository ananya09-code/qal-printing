import {
  type AdminOrder,
  type OrderChange,
  type OrderStatus,
  orderStatuses,
} from "../../../lib/adminOrders";
import { useFormatOrderNumber } from "../../../lib/orders";
import { buttonStyles } from "../../buttonStyles";
import { ChoiceButtons } from "../../create/ChoiceButtons";
import { useAsk } from "../../useAsk";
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
          onClick={() => send({ isPaid: !order.isPaid })}
          className={`${buttonStyles.outline} ${smallButton}`}
        >
          {order.isPaid ? t("Mark as not paid") : t("Mark as paid")}
        </button>
        {order.payment?.problem && !order.isPaid && (
          <button
            type="button"
            onClick={() =>
              send({ isPaymentRefused: !order.payment?.isRefused })
            }
            className={`${buttonStyles.outline} ${smallButton}`}
          >
            {order.payment.isRefused
              ? t("Check it again")
              : t("I didn't get it")}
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
