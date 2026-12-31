import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { ShirtPage } from "../../components/shirt/ShirtPage";
import { shirtQuery } from "../../lib/shirts";

export const Route = createFileRoute("/shirts/$slug")({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(shirtQuery(params.slug)),
  pendingComponent: () => <ShirtMessage>Loading shirt…</ShirtMessage>,
  notFoundComponent: () => (
    <ShirtMessage>We could not find that shirt.</ShirtMessage>
  ),
  component: Shirt,
});

function ShirtMessage({ children }: { children: ReactNode }) {
  return <main className="page-width py-16">{children}</main>;
}

function Shirt() {
  const { slug } = Route.useParams();
  const { data: shirt } = useSuspenseQuery(shirtQuery(slug));

  // The key starts the choices again when the customer opens another shirt.
  return <ShirtPage key={shirt.id} shirt={shirt} />;
}
