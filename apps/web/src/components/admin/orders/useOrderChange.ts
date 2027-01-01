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
  if (change.isPaid !== undefined) back.isPaid = order.isPaid;
  if (change.deliveryFeeEtb !== undefined) {
    back.deliveryFeeEtb = order.deliveryFeeEtb;
  }
  if (change.isPaymentRefused !== undefined) {
    back.isPaymentRefused = !change.isPaymentRefused;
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
    const { isPaymentRefused: _, isCallMissed: __, ...changed } = change;
    mutation.mutate({
      order: { ...order, ...changed },
      change: reverse(mutation.variables),
    });
  }

  return { ...mutation, undo };
}

export type OrderChanger = ReturnType<typeof useOrderChange>;
