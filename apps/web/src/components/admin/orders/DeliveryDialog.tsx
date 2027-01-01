import { type FormEvent, useState } from "react";
import { type AdminOrder, orderTotals } from "../../../lib/adminOrders";
import { formatPrice } from "../../../lib/formatPrice";
import { formatOrderNumber } from "../../../lib/orders";
import { buttonStyles } from "../../buttonStyles";
import { Dialog } from "../../Dialog";
import { TextField } from "../../TextField";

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
            {formatOrderNumber(order.orderNumber)} is not paid yet.
          </p>
        )}
        <TextField
          label={`Delivery to ${order.subCity}, ETB`}
          inputMode="numeric"
          maxLength={6}
          placeholder="0 is free"
          value={fee}
          onChange={(event) => setFee(event.target.value.replace(/\D/g, ""))}
        />
        <p className="flex justify-between gap-4 font-bold">
          <span>Shirts and delivery</span>
          <span>{formatPrice(priceEtb + Number(fee))}</span>
        </p>
        {isConfirming && fee === "" && (
          <p className="text-[15px] text-muted">
            You can leave it empty and fill it in later.
          </p>
        )}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className={`${buttonStyles.outline} min-h-12 flex-1 px-4`}
          >
            Go back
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
