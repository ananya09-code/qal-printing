import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import {
  type AdminOrder,
  needsPaymentCheck,
  type OrderStatus,
} from "../../../lib/adminOrders";
import { useFormatOrderNumber } from "../../../lib/orders";
import { CheckPaymentTag, PaidTag } from "../orders/OrderTags";
import { formatAge } from "./formatAge";
import { ShirtsToPrint } from "./ShirtsToPrint";
import { useLanguage } from "../../../lib/language";
import { useT } from "../../../lib/language";

type TodayOrderProps = {
  order: AdminOrder;
  now: number;
  // What the owner needs to know for this step
  children: ReactNode;
  buttons: ReactNode;
};

// The name opens the whole order on the Orders page.
export function TodayOrder(props: TodayOrderProps) {
  const language = useLanguage();
  const t = useT();
  const formatOrderNumber = useFormatOrderNumber();
  const { order, now, children, buttons } = props;
  const orderNumber = formatOrderNumber(order.orderNumber);

  return (
    <li className="space-y-3 border-b border-line py-4">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <Link
          to="/admin/orders"
          search={{
            status: order.status as OrderStatus,
            open: order.orderNumber,
          }}
          hash={`order-${order.orderNumber}`}
          className="group min-w-0 wrap-anywhere"
        >
          <b className="block group-hover:underline">{order.customerName}</b>
          <span className="block text-sm text-muted">
            {t("{order}, ordered {age}", {
              order: orderNumber,
              age: formatAge(order.createdAt, now, language),
            })}
          </span>
        </Link>
        <span className="flex flex-wrap gap-2">
          {order.status === "placed" && needsPaymentCheck(order) && (
            <CheckPaymentTag />
          )}
          <PaidTag order={order} />
        </span>
      </div>
      <ShirtsToPrint items={order.items} />
      <div className="space-y-1 wrap-anywhere">{children}</div>
      <div className="flex flex-wrap gap-2.5">{buttons}</div>
    </li>
  );
}
