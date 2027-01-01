import { type AdminOrder, orderTotals } from "../../../lib/adminOrders";
import { formatPrice } from "../../../lib/formatPrice";
import { formatPlace } from "../../../lib/places";
import { buttonStyles } from "../../buttonStyles";
import { MapButton } from "../MapButton";
import { OrderedShirt } from "./OrderedShirt";
import { OrderPayment } from "./OrderPayment";
import { OrderProgress } from "./OrderProgress";

const formatDate = (date: string) =>
  new Date(date).toLocaleString("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  });

export function OrderDetails({ order }: { order: AdminOrder }) {
  return (
    <div className="space-y-6 pt-2 pb-8">
      <div className="grid gap-6 rounded-md bg-charcoal p-4 md:grid-cols-2 md:p-6">
        <div className="space-y-4">
          <OrderProgress order={order} />
          {order.payment && (
            <OrderPayment order={order} payment={order.payment} />
          )}
        </div>

        <div className="space-y-3 wrap-anywhere">
          <a
            href={`tel:${order.phone}`}
            className={`${buttonStyles.gold} min-h-11 px-4 text-[15px]`}
          >
            Call {order.phone}
          </a>
          <p>Deliver to: {formatPlace(order)}</p>
          <MapButton place={order} />
          {order.note && <p>Note: {order.note}</p>}
          <p className="text-sm text-muted">
            Ordered {formatDate(order.createdAt)}
          </p>
        </div>
      </div>

      {order.items.map((item) => (
        <OrderedShirt key={item.id} item={item} />
      ))}

      <p className="flex flex-wrap items-baseline justify-between gap-x-6 border-t border-line pt-4">
        <span>Total, without delivery</span>
        <b className="text-xl">{formatPrice(orderTotals(order).priceEtb)}</b>
      </p>
    </div>
  );
}
