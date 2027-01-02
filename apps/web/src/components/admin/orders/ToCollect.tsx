import { type AdminOrder, findToCollect } from "../../../lib/adminOrders";
import { useFormatPrice } from "../../../lib/formatPrice";
import { useT } from "../../../lib/language";

// The money to ask for at the door
export function ToCollect({ order }: { order: AdminOrder }) {
  const formatPrice = useFormatPrice();
  const t = useT();
  const { etb, hasDelivery } = findToCollect(order);

  if (etb === 0 && hasDelivery) {
    return (
      <p className="font-semibold text-gold">{t("Nothing left to pay.")}</p>
    );
  }
  return (
    <p className={`font-semibold ${order.isPaid ? "" : "text-error"}`}>
      {etb > 0 && t("To collect: {price}", { price: formatPrice(etb) })}
      {etb > 0 && !hasDelivery && t(", and delivery")}
      {etb === 0 && t("To collect: delivery")}
    </p>
  );
}
