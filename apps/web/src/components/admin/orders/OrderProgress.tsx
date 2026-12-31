import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  type AdminOrder,
  adminOrdersQuery,
  changeOrder,
  type OrderChange,
  orderStatuses,
} from "../../../lib/adminOrders";
import { formatOrderNumber } from "../../../lib/orders";
import { buttonStyles } from "../../buttonStyles";
import { ChoiceButtons } from "../../create/ChoiceButtons";

// Any status can follow any other, so a wrong click is easy to fix.
export function OrderProgress({ order }: { order: AdminOrder }) {
  const queryClient = useQueryClient();

  const orderChange = useMutation({
    mutationFn: (change: OrderChange) => changeOrder(order.id, change),
    onSuccess: () => queryClient.invalidateQueries(adminOrdersQuery),
  });

  return (
    <fieldset disabled={orderChange.isPending} className="space-y-4">
      <legend className="sr-only">
        {formatOrderNumber(order.orderNumber)}
      </legend>
      <ChoiceButtons
        label="Status"
        options={orderStatuses}
        chosen={order.status}
        onChoose={(status) => orderChange.mutate({ status })}
      />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <b className={order.isPaid ? "text-gold" : undefined}>
          {order.isPaid ? "Paid" : "Not paid yet"}
        </b>
        <button
          type="button"
          onClick={() => orderChange.mutate({ isPaid: !order.isPaid })}
          className={`${buttonStyles.outline} min-h-11 px-4 text-[15px]`}
        >
          {order.isPaid ? "Mark as not paid" : "Mark as paid"}
        </button>
        {order.payment?.problem && !order.isPaid && (
          <button
            type="button"
            onClick={() =>
              orderChange.mutate({
                isPaymentRefused: !order.payment?.isRefused,
              })
            }
            className={`${buttonStyles.outline} min-h-11 px-4 text-[15px]`}
          >
            {order.payment.isRefused ? "Check it again" : "I didn't get it"}
          </button>
        )}
      </div>
      {orderChange.isError && (
        <p role="alert" className="text-[15px] font-semibold text-error">
          {orderChange.error.message}
        </p>
      )}
    </fieldset>
  );
}
