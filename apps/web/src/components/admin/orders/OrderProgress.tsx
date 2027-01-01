import {
  type AdminOrder,
  type OrderChange,
  type OrderStatus,
  orderStatuses,
} from "../../../lib/adminOrders";
import { formatOrderNumber } from "../../../lib/orders";
import { buttonStyles } from "../../buttonStyles";
import { ChoiceButtons } from "../../create/ChoiceButtons";
import { useAsk } from "../../useAsk";
import { NextStepButton } from "./NextStepButton";
import type { OrderChanger } from "./useOrderChange";

type OrderProgressProps = { order: AdminOrder; change: OrderChanger };

const smallButton = "min-h-11 px-4 text-[15px]";

// The next step is one button. Any other status is under "Change status", so a
// wrong tap is easy to fix but hard to make.
export function OrderProgress({ order, change }: OrderProgressProps) {
  const { ask, askDialog } = useAsk();
  const orderNumber = formatOrderNumber(order.orderNumber);
  const send = (changes: OrderChange) =>
    change.mutate({ order, change: changes });

  async function chooseStatus(status: OrderStatus) {
    if (status === order.status) return;
    const isSure =
      status !== "cancelled" ||
      (await ask({
        title: `Cancel ${orderNumber}?`,
        text: `${order.customerName} sees "This order was cancelled" in My orders.`,
        yes: "Cancel the order",
        no: "Keep it",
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
          {order.isPaid ? "Mark as not paid" : "Mark as paid"}
        </button>
        {order.payment?.problem && !order.isPaid && (
          <button
            type="button"
            onClick={() =>
              send({ isPaymentRefused: !order.payment?.isRefused })
            }
            className={`${buttonStyles.outline} ${smallButton}`}
          >
            {order.payment.isRefused ? "Check it again" : "I didn't get it"}
          </button>
        )}
      </div>
      <details>
        <summary className="flex min-h-11 w-fit cursor-pointer items-center font-bold underline decoration-2 underline-offset-4">
          Change status
        </summary>
        <div className="pt-2">
          <ChoiceButtons
            label="Status"
            options={orderStatuses}
            chosen={order.status}
            onChoose={chooseStatus}
          />
        </div>
      </details>
      {askDialog}
    </fieldset>
  );
}
