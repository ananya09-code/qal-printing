import { createFileRoute } from "@tanstack/react-router";
import { ShopPage } from "../../components/shop/ShopPage";
import { pageTitle } from "../../lib/pageTitle";

export const Route = createFileRoute("/shirts/")({
  head: () => pageTitle("Shop"),
  component: ShopPage,
});
