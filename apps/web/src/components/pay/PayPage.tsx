import { formatPrice } from "../../lib/formatPrice";
import { formatOrderNumber } from "../../lib/orders";
import type { PaymentPageData } from "../../lib/payments";
import { OrderSent } from "../order/OrderSent";
import { MyOrdersNote } from "../order/MyOrdersNote";
import { AddPaymentPicture } from "./AddPaymentPicture";
import { PayTo } from "./PayTo";
import { ReceiptForm } from "./ReceiptForm";

type PayPageProps = { orderId: string; page: PaymentPageData };

export function PayPage({ orderId, page }: PayPageProps) {
  const { orderNumber, totalEtb, isPaid, isCancelled, payTo, payment } = page;

  if (isCancelled) {
    return (
      <main className="page-width py-16">
        Order {formatOrderNumber(orderNumber)} is cancelled. Please don't pay
        for it.
      </main>
    );
  }
  if (isPaid) {
    return (
      <OrderSent title="We got your payment" orderNumber={orderNumber} />
    );
  }
  // The owner's Telebirr account isn't set up yet.
  if (!payTo) {
    return <OrderSent title="We got your order" orderNumber={orderNumber} />;
  }

  return (
    <main className="page-width max-w-140 space-y-8 py-10 md:py-16">
      <header className="space-y-3">
        <h1 className="text-[32px] leading-[1.02] font-black font-stretch-expanded tracking-[-0.03em] uppercase md:text-[44px]">
          We got your order
        </h1>
        <p className="text-lg">
          Your order is <b>{formatOrderNumber(orderNumber)}</b>. Now pay with
          Telebirr.
        </p>
      </header>

      <section className="space-y-4">
        <h2 className="text-xl font-extrabold">1. Send the money</h2>
        <PayTo name={payTo.name} number={payTo.number} />
        <p className="flex justify-between border-t border-line pt-4 text-xl font-extrabold">
          <span>Send exactly</span>
          <span>{formatPrice(totalEtb)}</span>
        </p>
        <p className="text-sm text-muted">
          Delivery is not in this price. We call you about it.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-extrabold">
          2. Tell us the transaction number
        </h2>
        <ReceiptForm orderId={orderId} payment={payment} />
        {payment?.problem && <AddPaymentPicture orderId={orderId} page={page} />}
      </section>

      <p className="text-sm text-muted">
        Paying later? Save this page's link, and open it again when you have
        paid.
      </p>
      <MyOrdersNote />
    </main>
  );
}
