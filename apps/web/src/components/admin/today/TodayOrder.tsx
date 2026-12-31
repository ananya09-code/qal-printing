import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import {
  type AdminOrder,
  orderPreviewLink,
  type OrderStatus,
} from "../../../lib/adminOrders";
import { formatOrderNumber } from "../../../lib/orders";
import { formatAge } from "./formatAge";

type TodayOrderProps = {
  order: AdminOrder;
  now: number;
  // What the owner needs to know for this step
  children: ReactNode;
  buttons: ReactNode;
};

// The picture and the name open the whole order on the Orders page.
export function TodayOrder(props: TodayOrderProps) {
  const { order, now, children, buttons } = props;
  const orderNumber = formatOrderNumber(order.orderNumber);
  const [firstItem] = order.items;

  return (
    <li className="space-y-3 border-b border-line py-4">
      <Link
        to="/admin/orders"
        search={{
          status: order.status as OrderStatus,
          open: order.orderNumber,
        }}
        hash={`order-${order.orderNumber}`}
        className="group grid grid-cols-[72px_minmax(0,1fr)] items-center gap-4"
      >
        {firstItem ? (
          <img
            src={orderPreviewLink(firstItem.id)}
            alt=""
            loading="lazy"
            className="aspect-5/3 w-full rounded bg-[#a9a69f] object-contain"
          />
        ) : (
          <span />
        )}
        <span className="wrap-anywhere">
          <b className="block group-hover:underline">{order.customerName}</b>
          <span className="block text-sm text-muted">
            {orderNumber}, ordered {formatAge(order.createdAt, now)}
          </span>
        </span>
      </Link>
      <div className="space-y-1 wrap-anywhere">{children}</div>
      <div className="flex flex-wrap gap-2.5">{buttons}</div>
    </li>
  );
}
