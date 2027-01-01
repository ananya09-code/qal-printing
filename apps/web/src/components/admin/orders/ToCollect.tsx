import { type AdminOrder, findToCollect } from "../../../lib/adminOrders";
import { formatPrice } from "../../../lib/formatPrice";

// The money to ask for at the door
export function ToCollect({ order }: { order: AdminOrder }) {
  const { etb, hasDelivery } = findToCollect(order);

  if (etb === 0 && hasDelivery) {
    return <p className="font-semibold text-gold">Nothing left to pay.</p>;
  }
  return (
    <p className={`font-semibold ${order.isPaid ? "" : "text-error"}`}>
      {etb > 0 && `To collect: ${formatPrice(etb)}`}
      {etb > 0 && !hasDelivery && ", and delivery"}
      {etb === 0 && "To collect: delivery"}
    </p>
  );
}
