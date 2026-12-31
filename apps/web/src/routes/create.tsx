import { createFileRoute, redirect } from "@tanstack/react-router";
import { CreatePage } from "../components/create/CreatePage";
import { unpackDesign } from "../components/create/finishDesign";
import { emptyDesign } from "../components/create/useDesign";
import { savedDesignQuery } from "../lib/savedDesigns";

export const Route = createFileRoute("/create")({
  // The design in the cart to change. Without one, the page starts empty.
  validateSearch: (search): { design?: string } =>
    typeof search.design === "string" ? { design: search.design } : {},
  loaderDeps: ({ search }) => ({ id: search.design }),
  loader: async ({ context, deps: { id } }) => {
    if (!id) return emptyDesign;
    const saved = await context.queryClient.fetchQuery(savedDesignQuery(id));
    if (!saved) throw redirect({ to: "/cart" });
    return unpackDesign(saved);
  },
  pendingComponent: () => (
    <main role="status" className="page-width py-16">
      Opening your design…
    </main>
  ),
  component: Create,
});

function Create() {
  const { design } = Route.useSearch();
  const start = Route.useLoaderData();

  return <CreatePage key={design ?? "new"} start={start} editedId={design} />;
}
