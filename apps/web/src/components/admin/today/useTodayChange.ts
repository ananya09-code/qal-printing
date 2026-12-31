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

// One change at a time for the whole page, so the last one can be undone.
export function useTodayChange() {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: ({ order, change }: Change) => changeOrder(order.id, change),
    onSuccess: () => queryClient.invalidateQueries(adminOrdersQuery),
  });

  // Puts back only what the last change touched.
  function undo() {
    if (!mutation.variables) return;
    const { order, change } = mutation.variables;
    mutation.mutate({
      order: { ...order, ...change },
      change: change.status
        ? { status: order.status as OrderStatus }
        : { isPaid: order.isPaid },
    });
  }

  return { ...mutation, undo };
}

export type TodayChange = ReturnType<typeof useTodayChange>;
