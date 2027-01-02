import { type FormEvent, useState } from "react";
import { type AdminOrder, orderTotals } from "../../../lib/adminOrders";
import { useFormatPrice } from "../../../lib/formatPrice";
import { useFormatOrderNumber } from "../../../lib/orders";
import { buttonStyles } from "../../buttonStyles";
import { Dialog } from "../../Dialog";
import { TextField } from "../../TextField";
import { useT } from "../../../lib/language";

type DeliveryDialogProps = {
  order: AdminOrder;
  title: string;
  buttonText: string;
  // True when the next step is printing, so a missing payment matters
  isConfirming?: boolean;
  // Null when the box is left empty
  onDone: (deliveryFeeEtb: number | null) => void;
  onClose: () => void;
};

// The delivery price that the owner and the customer agree on the phone
export function DeliveryDialog(props: DeliveryDialogProps) {
  const formatPrice = useFormatPrice();
  const formatOrderNumber = useFormatOrderNumber();
  const t = useT();
  const { order, title, buttonText, isConfirming, onDone, onClose } = props;
  const [fee, setFee] = useState(String(order.deliveryFeeEtb ?? ""));
  const { priceEtb } = orderTotals(order);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    onDone(fee === "" ? null : Number(fee));
  }

  return (
    <Dialog title={title} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        {isConfirming && !order.isPaid && (
          <p className="rounded-md border-2 border-error p-3 font-bold text-error">
            {t("{order} is not paid yet.", {
              order: formatOrderNumber(order.orderNumber),
            })}
          </p>
        )}
        <TextField
          label={t("Delivery to {place}, ETB", { place: t(order.subCity) })}
          inputMode="numeric"
          maxLength={6}
          placeholder={t("0 is free")}
          value={fee}
          onChange={(event) => setFee(event.target.value.replace(/\D/g, ""))}
        />
        <p className="flex justify-between gap-4 font-bold">
          <span>{t("Shirts and delivery")}</span>
          <span>{formatPrice(priceEtb + Number(fee))}</span>
        </p>
        {isConfirming && fee === "" && (
          <p className="text-[15px] text-muted">
            {t("You can leave it empty and fill it in later.")}
          </p>
        )}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className={`${buttonStyles.outline} min-h-12 flex-1 px-4`}
          >
            {t("Go back")}
          </button>
          <button
            type="submit"
            className={`${buttonStyles.gold} min-h-12 flex-1 px-4`}
          >
            {buttonText}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
