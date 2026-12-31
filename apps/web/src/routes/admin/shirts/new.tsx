import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ShirtFormPage } from "../../../components/admin/shirts/form/ShirtFormPage";
import { adminShirtsQuery } from "../../../lib/adminShirts";

export const Route = createFileRoute("/admin/shirts/new")({
  loader: ({ context }) => context.queryClient.fetchQuery(adminShirtsQuery),
  component: AddShirt,
});

function AddShirt() {
  const { data: shirts } = useSuspenseQuery(adminShirtsQuery);

  // The newest shirt is first. Its price is usually right for the next one too.
  return <ShirtFormPage startPriceEtb={shirts[0]?.priceEtb} />;
}
