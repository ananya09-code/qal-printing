import { type AdminOrder, orderTotals } from "../../../lib/adminOrders";
import { formatPrice } from "../../../lib/formatPrice";
import { formatPlace } from "../../../lib/places";
import { MapButton } from "../MapButton";
import { CallButton } from "./CallButton";
import { DeliveryFee } from "./DeliveryFee";
import { OrderedShirt } from "./OrderedShirt";
import { OrderPayment } from "./OrderPayment";
import { OrderProgress } from "./OrderProgress";
import { PaidTag } from "./OrderTags";
import { ToCollect } from "./ToCollect";
import type { OrderChanger } from "./useOrderChange";

const formatDate = (date: string) =>
  new Date(date).toLocaleString("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  });

type OrderDetailsProps = { order: AdminOrder; change: OrderChanger };

export function OrderDetails({ order, change }: OrderDetailsProps) {
  const { priceEtb } = orderTotals(order);
  const isCancelled = order.status === "cancelled";

  return (
    <div className="space-y-6 pt-2 pb-8">
      <div className="grid gap-6 rounded-md bg-charcoal p-4 md:grid-cols-2 md:p-6">
        {/* Who, where and paid or not come first: that is what the owner needs
            while calling or delivering. */}
        <div className="space-y-3 wrap-anywhere">
          <p className="flex flex-wrap items-center gap-3 text-xl font-extrabold">
            {order.customerName}
            {!isCancelled && <PaidTag order={order} />}
          </p>
          <p>{formatPlace(order)}</p>
          <div className="flex flex-wrap gap-2.5">
            <CallButton order={order} />
            <MapButton place={order} />
          </div>
          {order.note && <p>Note: {order.note}</p>}
          <p className="text-sm text-muted">
            Ordered {formatDate(order.createdAt)}
          </p>
        </div>

        <div className="space-y-4">
          <OrderProgress order={order} change={change} />
          {order.payment && (
            <OrderPayment order={order} payment={order.payment} />
          )}
        </div>
      </div>

      {order.items.map((item) => (
        <OrderedShirt key={item.id} item={item} />
      ))}

      <div className="space-y-1 border-t border-line pt-4">
        <p>
          Shirts: <b>{formatPrice(priceEtb)}</b>
        </p>
        <DeliveryFee order={order} change={change} />
        {order.deliveryFeeEtb !== null && (
          <p className="text-xl">
            Total: <b>{formatPrice(priceEtb + order.deliveryFeeEtb)}</b>
          </p>
        )}
        {!isCancelled && order.status !== "delivered" && (
          <ToCollect order={order} />
        )}
      </div>
    </div>
  );
}
