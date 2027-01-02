import { useMutation, useQueryClient } from "@tanstack/react-query";
import {
  type AdminOrder,
  adminOrdersQuery,
  changeOrder,
  type OrderChange,
  type OrderStatus,
} from "../../../lib/adminOrders";

// The order is as it was before the change.
type Change = { order: AdminOrder; change: OrderChange };

// The change that puts everything back, and only what the last one touched
function reverse({ order, change }: Change): OrderChange {
  const back: OrderChange = {};
  if (change.status) back.status = order.status as OrderStatus;
  if (change.paidEtb !== undefined) {
    back.paidEtb = order.paidEtb;
    back.paidBeforeEtb = change.paidEtb;
  }
  if (change.payments) {
    back.payments = change.payments.map(({ id }) => {
      const before = order.payments.find((payment) => payment.id === id);
      return {
        id,
        state: before?.isCounted
          ? "counted"
          : before?.isRefused
            ? "refused"
            : "open",
      };
    });
  }
  if (change.deliveryFeeEtb !== undefined) {
    back.deliveryFeeEtb = order.deliveryFeeEtb;
  }
  if (change.isCallMissed !== undefined) {
    back.isCallMissed = !change.isCallMissed;
  }
  return back;
}

// One change at a time for the whole page, so the last one can be undone.
export function useOrderChange() {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: ({ order, change }: Change) => changeOrder(order.id, change),
    onSuccess: () => queryClient.invalidateQueries(adminOrdersQuery),
  });

  function undo() {
    if (!mutation.variables) return;
    const { order, change } = mutation.variables;
    const { status, paidEtb, deliveryFeeEtb, payments = [] } = change;
    mutation.mutate({
      order: {
        ...order,
        status: status ?? order.status,
        paidEtb: paidEtb ?? order.paidEtb,
        deliveryFeeEtb:
          deliveryFeeEtb === undefined ? order.deliveryFeeEtb : deliveryFeeEtb,
        payments: order.payments.map((payment) => {
          const state = payments.find(({ id }) => id === payment.id)?.state;
          return state
            ? {
                ...payment,
                isCounted: state === "counted",
                isRefused: state === "refused",
              }
            : payment;
        }),
      },
      change: reverse(mutation.variables),
    });
  }

  return { ...mutation, undo };
}

export type OrderChanger = ReturnType<typeof useOrderChange>;
