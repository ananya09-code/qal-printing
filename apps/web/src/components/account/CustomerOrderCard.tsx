import { Link } from "@tanstack/react-router";
import type { CustomerOrder } from "../../lib/account";
import { formatDay } from "../../lib/formatDay";
import { useFormatPrice } from "../../lib/formatPrice";
import { useLanguage, useT } from "../../lib/language";
import { useFormatOrderNumber } from "../../lib/orders";
import { usePayLinks } from "../../lib/payLinks";
import { phoneLink, useShop } from "../../lib/shop";
import { buttonStyles } from "../buttonStyles";
import { OrderedShirts } from "./OrderedShirts";
import { OrderSteps } from "./OrderSteps";

export function CustomerOrderCard({ order }: { order: CustomerOrder }) {
  const formatPrice = useFormatPrice();
  const formatOrderNumber = useFormatOrderNumber();
  const { orderNumber, createdAt, status, totalEtb, deliveryFeeEtb } = order;
  // The account that sent the order has its id on every phone. For an older order,
  // only the browser that sent it knows.
  const savedId = usePayLinks()[orderNumber];
  const orderId = order.id ?? savedId;
  const phone = useShop()?.phone;
  const language = useLanguage();
  const t = useT();
  const isCancelled = status === "cancelled";
  const canPay =
    orderId && !order.isPaid && !order.isPaymentChecked && !isCancelled;

  return (
    <li className="space-y-4 border-t border-line py-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 className="text-xl font-extrabold">
          {formatOrderNumber(orderNumber)}
        </h2>
        <p className="text-muted">{formatDay(createdAt, language)}</p>
      </div>

      <OrderSteps order={order} />
      <OrderedShirts shirts={order.shirts} orderId={orderId} />

      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 font-bold">
        <p>
          {formatPrice(totalEtb)}
          <span className="block font-normal text-muted">
            {deliveryFeeEtb === null
              ? t("without delivery")
              : t("and {price} for delivery, at the door", {
                  price: formatPrice(deliveryFeeEtb),
                })}
          </span>
        </p>
        {/* A cancelled order must not look like it still needs paying. */}
        {(order.isPaid || !isCancelled) && <PaymentState order={order} />}
      </div>
      {order.tooMuchEtb > 0 && !isCancelled && (
        <p className="font-semibold">
          {t("You paid {price} too much. We will call you about it.", {
            price: formatPrice(order.tooMuchEtb),
          })}
        </p>
      )}

      {canPay && (
        <Link
          to="/pay/$orderId"
          params={{ orderId }}
          className={`${buttonStyles.gold} min-h-12.5 w-full px-5.5 md:w-auto`}
        >
          {t("Pay now")}
        </Link>
      )}
      {phone && (
        <p>
          {t("Something wrong? Call us:")}{" "}
          <a
            href={phoneLink(phone)}
            className="font-bold whitespace-nowrap underline hover:text-gold"
          >
            {phone}
          </a>
        </p>
      )}
    </li>
  );
}

function PaymentState({ order }: { order: CustomerOrder }) {
  const formatPrice = useFormatPrice();
  const t = useT();

  if (order.isPaid) return <p className="text-gold">{t("Paid")}</p>;
  return (
    <p className={order.isPaymentChecked ? "text-gold-light" : "text-muted"}>
      {order.isPaymentChecked
        ? t("We are checking your payment")
        : order.paidEtb > 0
          ? t("{price} left to pay", { price: formatPrice(order.leftEtb) })
          : t("Not paid yet")}
    </p>
  );
}
