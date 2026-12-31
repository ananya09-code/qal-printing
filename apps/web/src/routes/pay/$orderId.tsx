import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { PayPage } from "../../components/pay/PayPage";
import { paymentQuery } from "../../lib/payments";

export const Route = createFileRoute("/pay/$orderId")({
  // Always fresh, because the owner can mark the order as paid at any time
  loader: ({ context, params }) =>
    context.queryClient.fetchQuery(paymentQuery(params.orderId)),
  pendingComponent: () => <PayMessage>Loading your order…</PayMessage>,
  notFoundComponent: () => (
    <PayMessage>We could not find that order.</PayMessage>
  ),
  component: Pay,
});

function PayMessage({ children }: { children: ReactNode }) {
  return <main className="page-width py-16">{children}</main>;
}

function Pay() {
  const { orderId } = Route.useParams();
  const { data: page } = useSuspenseQuery(paymentQuery(orderId));

  return <PayPage key={orderId} orderId={orderId} page={page} />;
}
