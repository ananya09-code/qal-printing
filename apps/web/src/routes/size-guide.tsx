import { createFileRoute } from "@tanstack/react-router";
import { SizeGuidePage } from "../components/size-guide/SizeGuidePage";
import { pageTitle } from "../lib/pageTitle";

export const Route = createFileRoute("/size-guide")({
  head: () => pageTitle("Size guide"),
  component: SizeGuidePage,
});
