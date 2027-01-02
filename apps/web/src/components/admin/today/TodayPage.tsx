import { useSuspenseQuery } from "@tanstack/react-query";
import {
  type AdminOrder,
  adminOrdersQuery,
  orderTotals,
} from "../../../lib/adminOrders";
import { useFormatPrice } from "../../../lib/formatPrice";
import { formatPlace } from "../../../lib/places";
import { buttonStyles } from "../../buttonStyles";
import { ErrorText } from "../../ErrorText";
import { AdminHeading } from "../AdminHeading";
import { MapButton } from "../MapButton";
import { CallButton } from "../orders/CallButton";
import { DeliveryFee } from "../orders/DeliveryFee";
import { LastChange } from "../orders/LastChange";
import { NextStepButton } from "../orders/NextStepButton";
import { ToCollect } from "../orders/ToCollect";
import { useOrderChange } from "../orders/useOrderChange";
import { BigNumbers } from "./BigNumbers";
import { MissedCalls } from "./MissedCalls";
import { PaymentsToCheck } from "./PaymentsToCheck";
import { SetupWarnings } from "./SetupWarnings";
import { TodayList } from "./TodayList";
import { TodayOrder } from "./TodayOrder";
import { useT, useLanguage } from "../../../lib/language";
import { dateLocale } from "../../../lib/formatDay";
import { type Language } from "../../../lib/language";

const formatToday = (now: number, language: Language) =>
  new Date(now).toLocaleDateString(dateLocale(language), {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

// Who was never called comes first, oldest order on top. After that, who was
// called longest ago.
const sortCalls = (orders: AdminOrder[]) =>
  orders.toSorted((a, b) =>
    (a.lastCalledAt ?? "").localeCompare(b.lastCalledAt ?? ""),
  );

// What to do now, oldest orders first. It loads the orders again every minute
// while it is on the screen.
export function TodayPage() {
  const language = useLanguage();
  const formatPrice = useFormatPrice();
  const t = useT();
  const {
    data,
    dataUpdatedAt: now,
    isRefetchError,
  } = useSuspenseQuery({ ...adminOrdersQuery, refetchInterval: 60_000 });
  const orders = data.toSorted((a, b) => a.orderNumber - b.orderNumber);
  const change = useOrderChange();

  return (
    <>
      <AdminHeading>{formatToday(now, language)}</AdminHeading>
      {isRefetchError && (
        <ErrorText>
          {t(
            "We could not get new orders. Check your internet, then open this page again.",
          )}
        </ErrorText>
      )}
      <BigNumbers orders={orders} />
      <SetupWarnings />

      <fieldset disabled={change.isPending} className="space-y-9">
        <legend className="sr-only">{t("Orders to work on")}</legend>
        <PaymentsToCheck
          orders={orders}
          now={now}
          onPaid={(order) => change.mutate({ order, change: { isPaid: true } })}
          onRefused={(order) =>
            change.mutate({ order, change: { isPaymentRefused: true } })
          }
        />

        <div className="grid gap-9 lg:grid-cols-2">
          <TodayList
            title={t("Call these people first")}
            status="placed"
            emptyText={t("Nobody to call. New orders show here by themselves.")}
            orders={sortCalls(orders)}
          >
            {(order) => (
              <TodayOrder
                key={order.id}
                order={order}
                now={now}
                buttons={
                  <>
                    <CallButton order={order} />
                    <button
                      type="button"
                      onClick={() =>
                        change.mutate({ order, change: { isCallMissed: true } })
                      }
                      className={`${buttonStyles.outline} min-h-11 px-4 text-[15px]`}
                    >
                      {t("No answer")}
                    </button>
                    <NextStepButton order={order} change={change} />
                  </>
                }
              >
                <MissedCalls order={order} />
                <p>
                  {formatPlace(order, t)}
                  {t(".")} {t("Shirts:")}{" "}
                  <b>{formatPrice(orderTotals(order).priceEtb)}</b>
                </p>
                <DeliveryFee order={order} change={change} />
                {order.note && <p>{t("Note: {note}", { note: order.note })}</p>}
              </TodayOrder>
            )}
          </TodayList>

          <div className="space-y-9">
            <TodayList
              title={t("Print next")}
              status="printing"
              emptyText={t("Nothing to print.")}
              orders={orders}
            >
              {(order) => (
                <TodayOrder
                  key={order.id}
                  order={order}
                  now={now}
                  buttons={<NextStepButton order={order} change={change} />}
                >
                  {order.note && (
                    <p>{t("Note: {note}", { note: order.note })}</p>
                  )}
                </TodayOrder>
              )}
            </TodayList>

            <TodayList
              title={t("Deliver next")}
              status="ready"
              emptyText={t("Nothing to deliver.")}
              orders={orders}
            >
              {(order) => (
                <TodayOrder
                  key={order.id}
                  order={order}
                  now={now}
                  buttons={
                    <>
                      <CallButton order={order} />
                      <MapButton place={order} />
                      <NextStepButton order={order} change={change} />
                    </>
                  }
                >
                  <p>{formatPlace(order, t)}</p>
                  {order.note && (
                    <p>{t("Note: {note}", { note: order.note })}</p>
                  )}
                  <ToCollect order={order} />
                </TodayOrder>
              )}
            </TodayList>
          </div>
        </div>
      </fieldset>

      <LastChange change={change} />
    </>
  );
}
