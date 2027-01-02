import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ShirtFormPage } from "../../../../components/admin/shirts/form/ShirtFormPage";
import { LoadingAdmin } from "../../../../components/loading/LoadingAdmin";
import { adminShirtsQuery } from "../../../../lib/adminShirts";
import { pageTitle } from "../../../../lib/pageTitle";
import { useT } from "../../../../lib/language";

export const Route = createFileRoute("/admin/shirts/$slug/edit")({
  head: () => pageTitle("Edit a shirt"),
  loader: ({ context }) => context.queryClient.fetchQuery(adminShirtsQuery),
  pendingComponent: LoadingAdmin,
  component: EditShirt,
});

function EditShirt() {
  const t = useT();
  const { slug } = Route.useParams();
  const { data: shirts } = useSuspenseQuery(adminShirtsQuery);
  const shirt = shirts.find((shirt) => shirt.slug === slug);

  if (!shirt) return <p>{t("We could not find that shirt.")}</p>;
  return <ShirtFormPage key={shirt.id} shirt={shirt} />;
}
