import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ShirtFormPage } from "../../../components/admin/shirts/form/ShirtFormPage";
import { LoadingAdmin } from "../../../components/loading/LoadingAdmin";
import { adminShirtsQuery } from "../../../lib/adminShirts";
import { pageTitle } from "../../../lib/pageTitle";

export const Route = createFileRoute("/admin/shirts/new")({
  head: () => pageTitle("Add a shirt"),
  loader: ({ context }) => context.queryClient.fetchQuery(adminShirtsQuery),
  pendingComponent: LoadingAdmin,
  component: AddShirt,
});

function AddShirt() {
  const { data: shirts } = useSuspenseQuery(adminShirtsQuery);

  // The price of the newest shirt is usually right for the next one too.
  const [newest] = shirts.toSorted((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );
  return <ShirtFormPage startPriceEtb={newest?.priceEtb} />;
}
