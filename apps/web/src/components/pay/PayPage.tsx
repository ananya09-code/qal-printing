import { useEffect } from "react";
import { useFormatPrice } from "../../lib/formatPrice";
import { useT } from "../../lib/language";
import { useFormatOrderNumber } from "../../lib/orders";
import { rememberPayLink } from "../../lib/payLinks";
import type { PaymentPageData } from "../../lib/payments";
import { phoneLink, useShop } from "../../lib/shop";
import { DrawnCheck } from "../DrawnCheck";
import { MessagePage } from "../MessagePage";
import { MyOrdersNote } from "../order/MyOrdersNote";
import { OrderSent } from "../order/OrderSent";
import { ReadyTime } from "../ReadyTime";
import { AddPaymentPicture } from "./AddPaymentPicture";
import { isForUsToCheck } from "./customerPaymentTexts";
import { NextSteps } from "./NextSteps";
import { PaymentAnswer } from "./PaymentAnswer";
import { PayTo } from "./PayTo";
import { ReceiptForm } from "./ReceiptForm";

type PayPageProps = { orderId: string; page: PaymentPageData };

export function PayPage({ orderId, page }: PayPageProps) {
  const formatPrice = useFormatPrice();
  const formatOrderNumber = useFormatOrderNumber();
  const { orderNumber, totalEtb, isPaid, isCancelled, payTo, payment } = page;
  const shopPhone = useShop()?.phone;
  const t = useT();

  // My orders gets a "Pay now" button for this order.
  useEffect(() => {
    rememberPayLink(orderNumber, orderId);
  }, [orderNumber, orderId]);

  if (isCancelled) {
    return (
      <MessagePage title={t("This order is cancelled")}>
        <p>
          {formatOrderNumber(orderNumber)}
          {t(".")} {t("Please don't pay for it.")}
        </p>
      </MessagePage>
    );
  }
  if (isPaid) {
    return (
      <OrderSent title={t("We got your payment")} orderNumber={orderNumber} />
    );
  }
  // The owner's Telebirr account isn't set up yet.
  if (!payTo) {
    return (
      <OrderSent title={t("We got your order")} orderNumber={orderNumber} />
    );
  }

  // Then they have done their part, so nothing may look like paying again.
  const isChecking = isForUsToCheck(payment);
  const payForm = (
    <>
      <section className="space-y-4">
        <h2 className="text-xl font-extrabold">1. {t("Send the money")}</h2>
        <PayTo {...payTo} totalEtb={totalEtb} />
        <p className="text-sm text-muted">{t("This is without delivery.")}</p>
      </section>
      <SendProof orderId={orderId} page={page} number="2. " />
    </>
  );

  return (
    <main className="page-width max-w-140 space-y-8 py-10 md:py-16">
      <header className="space-y-3">
        {/* Draws again when the payment number arrives */}
        <DrawnCheck key={String(isChecking)} />
        <h1 className="text-[32px] leading-[1.02] font-black font-stretch-expanded tracking-[-0.03em] text-balance uppercase md:text-[44px]">
          {isChecking
            ? t("Thank you. We are checking your payment.")
            : t("We got your order")}
        </h1>
        <p className="text-lg">
          {t("Your order number:")} <b>{formatOrderNumber(orderNumber)}</b>
          {t(".")} {!isChecking && t("Now pay with Telebirr.")}
        </p>
        <ReadyTime className="font-semibold" />
      </header>

      {payment?.problem && <PaymentAnswer payment={payment} page={page} />}

      {isChecking ? (
        <details className="group rounded-md border-[1.5px] border-field px-4">
          <summary className="flex min-h-13 cursor-pointer items-center font-bold">
            {t("Send another number or a screenshot")}
          </summary>
          <div className="pb-5">
            <SendProof orderId={orderId} page={page} number="" />
          </div>
        </details>
      ) : (
        payForm
      )}

      <section className="space-y-4">
        <NextSteps hasPaid={isChecking} />
        {page.deliveryFeeEtb !== null && page.deliveryFeeEtb > 0 && (
          <p>
            {t("Delivery, to pay at the door:")}{" "}
            <b>{formatPrice(page.deliveryFeeEtb)}</b>
          </p>
        )}
        {shopPhone && (
          <p>
            {t("Something wrong? Call us:")}{" "}
            <a
              href={phoneLink(shopPhone)}
              className="font-bold whitespace-nowrap underline hover:text-gold"
            >
              {shopPhone}
            </a>
          </p>
        )}
        {!isChecking && (
          <p className="text-sm text-muted">
            {t(
              'Paying later? Open My orders on this phone or computer and press "Pay now".',
            )}
          </p>
        )}
      </section>
      <MyOrdersNote />
    </main>
  );
}

type SendProofProps = PayPageProps & { number: string };

// The transaction number, or a screenshot for who can't find it
function SendProof({ orderId, page, number }: SendProofProps) {
  const t = useT();

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-extrabold">
        {number}
        {t("Tell us the transaction number")}
      </h2>
      <ReceiptForm orderId={orderId} />
      <AddPaymentPicture orderId={orderId} page={page} />
    </section>
  );
}
