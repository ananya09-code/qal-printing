import { useSuspenseQuery } from "@tanstack/react-query";
import {
  type AdminOrder,
  adminOrdersQuery,
  orderTotals,
  type OrderStatus,
} from "../../../lib/adminOrders";
import { formatPrice } from "../../../lib/formatPrice";
import { formatPlace } from "../../../lib/places";
import { buttonStyles } from "../../buttonStyles";
import { AdminHeading } from "../AdminHeading";
import { MapButton } from "../MapButton";
import { BigNumbers } from "./BigNumbers";
import { CallButton } from "./CallButton";
import { LastChange } from "./LastChange";
import { PaymentsToCheck } from "./PaymentsToCheck";
import { TodayList } from "./TodayList";
import { TodayOrder } from "./TodayOrder";
import { useTodayChange } from "./useTodayChange";

const formatToday = (now: number) =>
  new Date(now).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

// "2 × black L, 1 × white M"
const listShirts = ({ items }: AdminOrder) =>
  items
    .map(({ quantity, color, size }) => `${quantity} × ${color} ${size}`)
    .join(", ");

// What to do now, oldest orders first. It loads the orders again every minute
// while it is on the screen.
export function TodayPage() {
  const {
    data,
    dataUpdatedAt: now,
    isRefetchError,
  } = useSuspenseQuery({ ...adminOrdersQuery, refetchInterval: 60_000 });
  const orders = data.toSorted((a, b) => a.orderNumber - b.orderNumber);
  const change = useTodayChange();

  const moveButton = (
    order: AdminOrder,
    status: OrderStatus,
    label: string,
  ) => (
    <button
      type="button"
      onClick={() => change.mutate({ order, change: { status } })}
      className={`${buttonStyles.gold} min-h-11 px-4 text-[15px]`}
    >
      {label}
    </button>
  );

  return (
    <>
      <AdminHeading>{formatToday(now)}</AdminHeading>
      {isRefetchError && (
        <p role="alert" className="font-semibold text-error">
          We could not get new orders. Check your internet, then open this page
          again.
        </p>
      )}
      <BigNumbers orders={orders} />

      <fieldset disabled={change.isPending} className="space-y-9">
        <legend className="sr-only">Orders to work on</legend>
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
            title="Call these people first"
            status="placed"
            emptyText="Nobody to call. New orders show here by themselves."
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
                    {moveButton(order, "printing", "Confirmed")}
                  </>
                }
              >
                <p>
                  {listShirts(order)},{" "}
                  {formatPrice(orderTotals(order).priceEtb)}
                </p>
                <p>{formatPlace(order)}</p>
                {order.note && <p>Note: {order.note}</p>}
              </TodayOrder>
            )}
          </TodayList>

          <div className="space-y-9">
            <TodayList
              title="Print next"
              status="printing"
              emptyText="Nothing to print."
              orders={orders}
            >
              {(order) => (
                <TodayOrder
                  key={order.id}
                  order={order}
                  now={now}
                  buttons={moveButton(order, "ready", "Printed")}
                >
                  <p>{listShirts(order)}</p>
                  {order.note && <p>Note: {order.note}</p>}
                </TodayOrder>
              )}
            </TodayList>

            <TodayList
              title="Deliver next"
              status="ready"
              emptyText="Nothing to deliver."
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
                      {moveButton(order, "delivered", "Delivered")}
                    </>
                  }
                >
                  <p>{formatPlace(order)}</p>
                  {order.note && <p>Note: {order.note}</p>}
                  <p className={order.isPaid ? "text-gold" : "font-semibold"}>
                    {order.isPaid
                      ? "Paid"
                      : `Not paid yet: ${formatPrice(orderTotals(order).priceEtb)}, without delivery`}
                  </p>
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
