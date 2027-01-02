import {
  type AdminOrder,
  findBalance,
  findToCollect,
} from "../../../lib/adminOrders";
import { useFormatPrice } from "../../../lib/formatPrice";
import { useT } from "../../../lib/language";

// The money to ask for at the door
export function ToCollect({ order }: { order: AdminOrder }) {
  const formatPrice = useFormatPrice();
  const t = useT();
  const { etb, hasDelivery } = findToCollect(order);
  const { tooMuchEtb } = findBalance(order);

  return (
    <>
      {etb === 0 && hasDelivery ? (
        <p className="font-semibold text-gold">{t("Nothing left to pay.")}</p>
      ) : (
        <p className={`font-semibold ${order.isPaid ? "" : "text-error"}`}>
          {etb > 0 && t("To collect: {price}", { price: formatPrice(etb) })}
          {etb > 0 && !hasDelivery && t(", and delivery")}
          {etb === 0 && t("To collect: delivery")}
        </p>
      )}
      {tooMuchEtb > 0 && (
        <p className="font-semibold text-error">
          {t(
            "The customer paid {price} too much. Agree with them what to do.",
            {
              price: formatPrice(tooMuchEtb),
            },
          )}
        </p>
      )}
    </>
  );
}
