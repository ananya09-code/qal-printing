import { useSuspenseQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { formatPrice } from "../../lib/formatPrice";
import { shirtPhotoLink } from "../../lib/shirtImage";
import { shirtQuery } from "../../lib/shirts";

export const Route = createFileRoute("/shirts/$slug")({
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(shirtQuery(params.slug)),
  pendingComponent: () => <ShirtLayout>Loading shirt…</ShirtLayout>,
  notFoundComponent: () => (
    <ShirtLayout>We could not find that shirt.</ShirtLayout>
  ),
  component: Shirt,
});

function ShirtLayout({ children }: { children: ReactNode }) {
  return <main className="mx-auto max-w-5xl p-4 py-10">{children}</main>;
}

function Shirt() {
  const { slug } = Route.useParams();
  const { data: shirt } = useSuspenseQuery(shirtQuery(slug));

  return (
    <ShirtLayout>
      <Link to="/shirts" className="text-neutral-400 hover:text-white">
        All shirts
      </Link>
      {shirt.photoId && (
        <img
          src={shirtPhotoLink(shirt.photoId)}
          alt={shirt.name}
          className="mt-4 w-full max-w-md"
        />
      )}
      <h1 className="mt-4 text-3xl font-black">{shirt.name}</h1>
      <p className="mt-2 text-xl">{formatPrice(shirt.priceEtb)}</p>
      {!shirt.isInStock && <p className="mt-2 font-bold">Out of stock</p>}
      <p className="mt-4 text-neutral-400">{shirt.description}</p>
      <p className="mt-4">Colors: {shirt.colors.join(", ")}</p>
      <p className="mt-1">Sizes: {shirt.sizes.join(", ")}</p>
    </ShirtLayout>
  );
}
