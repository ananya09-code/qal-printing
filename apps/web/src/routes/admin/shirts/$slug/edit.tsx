import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ShirtFormPage } from "../../../../components/admin/shirts/form/ShirtFormPage";
import { adminShirtsQuery } from "../../../../lib/adminShirts";
import { pageTitle } from "../../../../lib/pageTitle";

export const Route = createFileRoute("/admin/shirts/$slug/edit")({
  head: () => pageTitle("Edit a shirt"),
  loader: ({ context }) => context.queryClient.fetchQuery(adminShirtsQuery),
  component: EditShirt,
});

function EditShirt() {
  const { slug } = Route.useParams();
  const { data: shirts } = useSuspenseQuery(adminShirtsQuery);
  const shirt = shirts.find((shirt) => shirt.slug === slug);

  if (!shirt) return <p>We could not find that shirt.</p>;
  return <ShirtFormPage key={shirt.id} shirt={shirt} />;
}
