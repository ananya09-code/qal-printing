import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { MessagePage } from "../../components/MessagePage";
import { PayPage } from "../../components/pay/PayPage";
import { useT } from "../../lib/language";
import { pageTitle } from "../../lib/pageTitle";
import { paymentQuery } from "../../lib/payments";

export const Route = createFileRoute("/pay/$orderId")({
  head: () => pageTitle("Pay"),
  // Always fresh, because the owner can mark the order as paid at any time
  loader: ({ context, params }) =>
    context.queryClient.fetchQuery(paymentQuery(params.orderId)),
  pendingComponent: LoadingOrder,
  notFoundComponent: OrderNotFound,
  component: Pay,
});

function LoadingOrder() {
  const t = useT();
  return (
    <main role="status" className="page-width py-16">
      {t("Loading your order…")}
    </main>
  );
}

function OrderNotFound() {
  const t = useT();
  return <MessagePage title={t("We could not find that order")} />;
}

function Pay() {
  const { orderId } = Route.useParams();
  const { data: page } = useSuspenseQuery(paymentQuery(orderId));

  return <PayPage key={orderId} orderId={orderId} page={page} />;
}
