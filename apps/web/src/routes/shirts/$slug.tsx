import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { MessagePage } from "../../components/MessagePage";
import { ShirtPage } from "../../components/shirt/ShirtPage";
import { useT } from "../../lib/language";
import { pageTitle } from "../../lib/pageTitle";
import { shirtQuery } from "../../lib/shirts";

export const Route = createFileRoute("/shirts/$slug")({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(shirtQuery(params.slug)),
  head: ({ loaderData }) => pageTitle(`${loaderData?.name ?? "Our"} shirt`),
  pendingComponent: LoadingShirt,
  notFoundComponent: ShirtNotFound,
  component: Shirt,
});

function LoadingShirt() {
  const t = useT();
  return (
    <main role="status" className="page-width min-h-[62svh] py-16">
      {t("Loading the shirt…")}
    </main>
  );
}

function ShirtNotFound() {
  const t = useT();
  return <MessagePage title={t("We could not find that shirt")} />;
}

function Shirt() {
  const { slug } = Route.useParams();
  const { data: shirt } = useSuspenseQuery(shirtQuery(slug));

  // The key starts the choices again when the customer opens another shirt.
  return <ShirtPage key={shirt.id} shirt={shirt} />;
}
