import { createFileRoute, redirect } from "@tanstack/react-router";
import { useEffect } from "react";
import { CreatePage } from "../components/create/CreatePage";
import { openDesign } from "../components/create/openDesign";
import { pageTitle } from "../lib/pageTitle";
import { savedDesignQuery } from "../lib/savedDesigns";

type CreateSearch = {
  // The design in the cart to change. Without one, the page opens the last
  // design that is not in the cart yet.
  design?: string;
  // A word to put on the shirt, from the landing page
  word?: string;
};

const readText = (value: unknown) =>
  typeof value === "string" ? value : undefined;

export const Route = createFileRoute("/create")({
  head: () => pageTitle("Make your own shirt"),
  validateSearch: (search): CreateSearch => ({
    design: readText(search.design),
    word: readText(search.word),
  }),
  loaderDeps: ({ search }) => search,
  loader: async ({ context, deps: { design: id, word } }) => {
    if (!id) return openDesign(null, word);
    const saved = await context.queryClient.fetchQuery(savedDesignQuery(id));
    if (!saved) throw redirect({ to: "/cart" });
    return openDesign(saved, word);
  },
  // The design changes all the time, so never open an old copy of it.
  gcTime: 0,
  preload: false,
  pendingComponent: () => (
    <main role="status" className="page-width py-16">
      Opening your design…
    </main>
  ),
  component: Create,
});

function Create() {
  const { design, word } = Route.useSearch();
  const start = Route.useLoaderData();
  const navigate = Route.useNavigate();

  // The word is on the shirt now. A refresh must not bring it back later.
  useEffect(() => {
    if (word) navigate({ search: { design }, replace: true });
  }, [word, design, navigate]);

  return <CreatePage key={design ?? "new"} start={start} editedId={design} />;
}
