import { type FormEvent, useState } from "react";
import {
  type AdminOrder,
  countMoney,
  findBalance,
  isOpenPayment,
  orderTotals,
} from "../../../lib/adminOrders";
import { useFormatPrice } from "../../../lib/formatPrice";
import { useT } from "../../../lib/language";
import { useFormatOrderNumber } from "../../../lib/orders";
import { buttonStyles } from "../../buttonStyles";
import { Dialog } from "../../Dialog";
import { TextField } from "../../TextField";
import type { OrderChanger } from "./useOrderChange";

type MoneyButtonProps = { order: AdminOrder; change: OrderChanger };

// For when the customer paid only a part, or the owner gave some money back
export function MoneyButton({ order, change }: MoneyButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const t = useT();

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className={`${buttonStyles.outline} min-h-11 px-4 text-[15px]`}
      >
        {t("Another amount")}
      </button>
      {isOpen && (
        <MoneyDialog
          order={order}
          onDone={(paidEtb) => {
            setIsOpen(false);
            change.mutate({ order, change: countMoney(order, paidEtb) });
          }}
          onClose={() => setIsOpen(false)}
        />
      )}
    </>
  );
}

type MoneyDialogProps = {
  order: AdminOrder;
  onDone: (paidEtb: number) => void;
  onClose: () => void;
};

function MoneyDialog({ order, onDone, onClose }: MoneyDialogProps) {
  const formatOrderNumber = useFormatOrderNumber();
  const formatPrice = useFormatPrice();
  const t = useT();
  // What the receipts that wait say, so the owner often only has to press Save
  const waitingEtb = order.payments
    .filter(isOpenPayment)
    .reduce((sum, payment) => sum + (payment.paidEtb ?? 0), 0);
  const [typed, setTyped] = useState(String(order.paidEtb + waitingEtb || ""));
  const paidEtb = Number(typed);
  const { leftEtb, tooMuchEtb } = findBalance({ ...order, paidEtb });

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    onDone(paidEtb);
  }

  return (
    <Dialog
      title={t("How much did you get for {order}?", {
        order: formatOrderNumber(order.orderNumber),
      })}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <TextField
          label={t("All the money for the shirts, ETB")}
          inputMode="decimal"
          // Telebirr can have cents.
          pattern="\d+(\.\d{1,2})?"
          title={t("Enter how much you got, in birr.")}
          maxLength={9}
          required
          value={typed}
          onChange={(event) =>
            setTyped(event.target.value.replace(/[^\d.]/g, ""))
          }
        />
        <p className="text-[15px] text-muted">
          {t("Add up every payment for this order, without delivery.")}
        </p>
        <dl className="space-y-1">
          <div className="flex justify-between gap-4">
            <dt>{t("Price of the shirts")}</dt>
            <dd>{formatPrice(orderTotals(order).priceEtb)}</dd>
          </div>
          {!Number.isNaN(paidEtb) && (
            <div className="flex justify-between gap-4 font-bold">
              <dt>{tooMuchEtb > 0 ? t("Too much") : t("Still missing")}</dt>
              <dd>{formatPrice(tooMuchEtb || leftEtb)}</dd>
            </div>
          )}
        </dl>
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
            {t("Save")}
          </button>
        </div>
      </form>
    </Dialog>
  );
}
