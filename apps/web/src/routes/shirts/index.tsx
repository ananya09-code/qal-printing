import { useSuspenseQuery } from "@tanstack/react-query";
import {
  createFileRoute,
  type ErrorComponentProps,
  Link,
} from "@tanstack/react-router";
import { shirtsQuery } from "../../lib/shirts";

export const Route = createFileRoute("/shirts/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(shirtsQuery),
  pendingComponent: () => <p>Loading shirts…</p>,
  errorComponent: ShirtsError,
  component: Shirts,
});

function Shirts() {
  const { data: shirts } = useSuspenseQuery(shirtsQuery);

  return (
    <>
      <h1 className="text-3xl font-black">Shirts</h1>
      {shirts.length === 0 && (
        <p className="mt-4 text-neutral-400">No shirts yet.</p>
      )}
      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {shirts.map((shirt) => (
          <li key={shirt.id}>
            <Link
              to="/shirts/$slug"
              params={{ slug: shirt.slug }}
              className="block border border-neutral-800 p-6 hover:border-neutral-500"
            >
              <h2 className="text-lg font-bold">{shirt.name}</h2>
              <p className="mt-1 text-neutral-400">{shirt.priceEtb} ETB</p>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

function ShirtsError({ error }: ErrorComponentProps) {
  return (
    <>
      <h1 className="text-3xl font-black">
        {error instanceof Error ? error.message : "Unknown error"}
      </h1>
      {import.meta.env.DEV && (
        <p className="mt-4 text-neutral-400">
          Check DATABASE_URL in apps/api/.env, run pnpm db:migrate and pnpm
          db:seed, then reload.
        </p>
      )}
    </>
  );
}
