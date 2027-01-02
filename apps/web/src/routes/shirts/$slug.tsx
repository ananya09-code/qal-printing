import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { LoadingShirt } from "../../components/loading/LoadingShirt";
import { MessagePage } from "../../components/MessagePage";
import { ShirtPage } from "../../components/shirt/ShirtPage";
import { translate, useT } from "../../lib/language";
import { pageTitle } from "../../lib/pageTitle";
import { shirtQuery } from "../../lib/shirts";
import { shirtNameIn } from "../../lib/shirtText";

export const Route = createFileRoute("/shirts/$slug")({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(shirtQuery(params.slug)),
  head: ({ loaderData: shirt }) =>
    shirt
      ? pageTitle(
          `${shirt.name} shirt`,
          translate("am", "{name} shirt", { name: shirtNameIn("am", shirt) }),
        )
      : pageTitle("Shop"),
  pendingComponent: LoadingShirt,
  notFoundComponent: ShirtNotFound,
  component: Shirt,
});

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
