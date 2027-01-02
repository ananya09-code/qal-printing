import { Link } from "@tanstack/react-router";
import { ChevronDown } from "lucide-react";
import {
  type AdminOrder,
  orderPreviewLink,
  orderTotals,
} from "../../../lib/adminOrders";
import { useFormatPrice } from "../../../lib/formatPrice";
import { useFormatOrderNumber } from "../../../lib/orders";
import { Photo } from "../../Photo";
import { OrderDetails } from "./OrderDetails";
import { OrderTags } from "./OrderTags";
import type { OrderChanger } from "./useOrderChange";
import { dateLocale } from "../../../lib/formatDay";
import { type Language, useLanguage, useT } from "../../../lib/language";

const formatDay = (date: string, language: Language) =>
  new Date(date).toLocaleDateString(dateLocale(language), {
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
  const language = useLanguage();
  const t = useT();
  const formatPrice = useFormatPrice();
  const formatOrderNumber = useFormatOrderNumber();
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
            {formatOrderNumber(order.orderNumber)}
            {t(",")} {formatDay(order.createdAt, language)}
          </span>
        </span>
        <span className="min-w-0 max-md:col-start-2 max-md:row-start-2 max-md:flex max-md:flex-wrap max-md:items-baseline max-md:gap-x-2.5">
          <span className="block font-semibold">{formatPrice(priceEtb)}</span>
          <span className="block text-sm wrap-anywhere text-muted">
            {t(shirtCount === 1 ? "1 shirt" : "{count} shirts", {
              count: shirtCount,
            })}
            {t(",")} {t(order.subCity)}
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
