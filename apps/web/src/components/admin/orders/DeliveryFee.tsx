import { useState } from "react";
import type { AdminOrder } from "../../../lib/adminOrders";
import { formatPrice } from "../../../lib/formatPrice";
import { DeliveryDialog } from "./DeliveryDialog";
import type { OrderChanger } from "./useOrderChange";

type DeliveryFeeProps = { order: AdminOrder; change: OrderChanger };

// The delivery price of one order, with a button to change it
export function DeliveryFee({ order, change }: DeliveryFeeProps) {
  const [isOpen, setIsOpen] = useState(false);
  const fee = order.deliveryFeeEtb;

  return (
    <div className="flex flex-wrap items-center gap-x-3">
      <span>
        Delivery:{" "}
        <b>{fee === null ? "no price yet" : fee === 0 ? "free" : formatPrice(fee)}</b>
      </span>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="min-h-11 text-[15px] font-bold underline decoration-2 underline-offset-4"
      >
        {fee === null ? "Add the price" : "Change"}
      </button>
      {isOpen && (
        <DeliveryDialog
          order={order}
          title="Delivery price"
          buttonText="Save"
          onDone={(deliveryFeeEtb) => {
            setIsOpen(false);
            change.mutate({ order, change: { deliveryFeeEtb } });
          }}
          onClose={() => setIsOpen(false)}
        />
      )}
    </div>
  );
}
