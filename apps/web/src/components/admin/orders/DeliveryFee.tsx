import { useState } from "react";
import type { AdminOrder } from "../../../lib/adminOrders";
import { useFormatPrice } from "../../../lib/formatPrice";
import { DeliveryDialog } from "./DeliveryDialog";
import type { OrderChanger } from "./useOrderChange";
import { useT } from "../../../lib/language";

type DeliveryFeeProps = { order: AdminOrder; change: OrderChanger };

// The delivery price of one order, with a button to change it
export function DeliveryFee({ order, change }: DeliveryFeeProps) {
  const formatPrice = useFormatPrice();
  const t = useT();
  const [isOpen, setIsOpen] = useState(false);
  const fee = order.deliveryFeeEtb;

  return (
    <div className="flex flex-wrap items-center gap-x-3">
      <span>
        {t("Delivery:")}{" "}
        <b>
          {fee === null
            ? t("no price yet")
            : fee === 0
              ? t("free")
              : formatPrice(fee)}
        </b>
      </span>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="min-h-11 text-[15px] font-bold underline decoration-2 underline-offset-4"
      >
        {fee === null ? t("Add the price") : t("Change")}
      </button>
      {isOpen && (
        <DeliveryDialog
          order={order}
          title={t("Delivery price")}
          buttonText={t("Save")}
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
