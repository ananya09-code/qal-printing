import { useState } from "react";
import type { AdminOrder, OrderStatus } from "../../../lib/adminOrders";
import { useFormatOrderNumber } from "../../../lib/orders";
import { buttonStyles } from "../../buttonStyles";
import { DeliveryDialog } from "./DeliveryDialog";
import type { OrderChanger } from "./useOrderChange";
import { useT } from "../../../lib/language";

type Step = { status: OrderStatus; label: string };

const confirm: Step = { status: "printing", label: "Confirm and print" };
const deliver: Step = { status: "delivered", label: "Mark as delivered" };

// Finished orders have no next step.
const nextSteps: Partial<Record<AdminOrder["status"], Step>> = {
  placed: confirm,
  confirmed: confirm,
  printing: { status: "ready", label: "Mark as printed" },
  ready: deliver,
  on_the_way: deliver,
};

type NextStepButtonProps = { order: AdminOrder; change: OrderChanger };

// The one button that is usually right. Before printing, it asks about a missing
// payment or delivery price.
export function NextStepButton({ order, change }: NextStepButtonProps) {
  const formatOrderNumber = useFormatOrderNumber();
  const t = useT();
  const [isAsking, setIsAsking] = useState(false);
  const step = nextSteps[order.status];
  if (!step) return null;

  const isComplete = order.isPaid && order.deliveryFeeEtb !== null;

  return (
    <>
      <button
        type="button"
        onClick={() => {
          if (step === confirm && !isComplete) setIsAsking(true);
          else change.mutate({ order, change: { status: step.status } });
        }}
        className={`${buttonStyles.gold} min-h-11 px-4 text-[15px]`}
      >
        {t(step.label)}
      </button>
      {isAsking && (
        <DeliveryDialog
          order={order}
          title={t("Confirm {order} for {name}?", {
            order: formatOrderNumber(order.orderNumber),
            name: order.customerName,
          })}
          buttonText={order.isPaid ? t(step.label) : t("Print it anyway")}
          isConfirming
          onDone={(deliveryFeeEtb) => {
            setIsAsking(false);
            change.mutate({
              order,
              change: { status: step.status, deliveryFeeEtb },
            });
          }}
          onClose={() => setIsAsking(false)}
        />
      )}
    </>
  );
}
