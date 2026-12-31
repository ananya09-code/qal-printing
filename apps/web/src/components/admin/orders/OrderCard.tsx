import type { AdminOrder } from "../../../lib/adminOrders";
import { formatOrderNumber } from "../../../lib/orders";
import { OrderedShirt } from "./OrderedShirt";

const formatDate = (date: string) =>
  new Date(date).toLocaleString("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  });

export function OrderCard({ order }: { order: AdminOrder }) {
  return (
    <li className="space-y-5 rounded-md border border-line p-4 md:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 className="text-2xl font-black font-stretch-expanded">
          {formatOrderNumber(order.orderNumber)}
        </h2>
        <p className="text-sm text-muted">{formatDate(order.createdAt)}</p>
      </div>

      <div className="wrap-anywhere">
        <p>
          <b>{order.customerName}</b>,{" "}
          <a href={`tel:${order.phone}`} className="underline">
            {order.phone}
          </a>
        </p>
        <p>
          {order.subCity}, {order.landmark}
        </p>
        {order.note && <p className="mt-2">Note: {order.note}</p>}
      </div>

      {order.items.map((item) => (
        <OrderedShirt key={item.id} item={item} />
      ))}
    </li>
  );
}
