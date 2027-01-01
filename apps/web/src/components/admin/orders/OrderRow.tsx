import { Link } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";
import {
  type AdminOrder,
  orderPreviewLink,
  orderTotals,
} from "../../../lib/adminOrders";
import { formatPrice } from "../../../lib/formatPrice";
import { formatOrderNumber } from "../../../lib/orders";
import { Photo } from "../../Photo";
import { OrderDetails } from "./OrderDetails";
import { OrderTags } from "./OrderTags";
import type { OrderChanger } from "./useOrderChange";

const formatDay = (date: string) =>
  new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });

// One line to scan. Clicking it opens the whole order underneath.
type OrderRowProps = {
  order: AdminOrder;
  isOpen: boolean;
  change: OrderChanger;
};

export function OrderRow({ order, isOpen, change }: OrderRowProps) {
  const { shirtCount, priceEtb } = orderTotals(order);
  const [firstItem] = order.items;

  return (
    <li
      // Links on the Today page and in Telegram alerts scroll to this.
      id={`order-${order.orderNumber}`}
      className="scroll-mt-20 border-b border-line"
    >
      <Link
        to="/admin/orders"
        search={({ status, find }) => ({
          status,
          find,
          open: isOpen ? undefined : order.orderNumber,
        })}
        resetScroll={false}
        aria-expanded={isOpen}
        className="grid grid-cols-[72px_minmax(0,1fr)_20px] items-center gap-x-4 gap-y-2.5 py-3.5 hover:bg-charcoal/60 md:grid-cols-[88px_minmax(0,1.3fr)_minmax(0,1fr)_190px_20px] md:gap-x-6"
      >
        {firstItem ? (
          <Photo
            src={orderPreviewLink(firstItem.id)}
            alt=""
            loading="lazy"
            className="aspect-5/3 w-full rounded bg-[#a9a69f] object-contain"
          />
        ) : (
          <span />
        )}
        <span className="min-w-0 wrap-anywhere">
          <b className="block">{order.customerName}</b>
          <span className="block text-sm text-muted">
            {formatOrderNumber(order.orderNumber)}, {formatDay(order.createdAt)}
          </span>
        </span>
        <span className="min-w-0 max-md:col-start-2 max-md:row-start-2 max-md:flex max-md:flex-wrap max-md:items-baseline max-md:gap-x-2.5">
          <span className="block font-semibold">{formatPrice(priceEtb)}</span>
          <span className="block text-sm wrap-anywhere text-muted">
            {shirtCount} {shirtCount === 1 ? "shirt" : "shirts"},{" "}
            {order.subCity}
          </span>
        </span>
        <span className="max-md:col-start-2 max-md:row-start-3 max-md:justify-self-start">
          <OrderTags order={order} />
        </span>
        <ChevronDown
          aria-hidden="true"
          className={`size-5 transition-transform max-md:col-start-3 max-md:row-start-1 ${isOpen ? "rotate-180" : ""}`}
        />
      </Link>
      {isOpen && <OrderDetails order={order} change={change} />}
    </li>
  );
}
