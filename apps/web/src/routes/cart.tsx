import { createFileRoute } from "@tanstack/react-router";
import { CartPage } from "../components/cart/CartPage";
import { pageTitle } from "../lib/pageTitle";

export const Route = createFileRoute("/cart")({
  head: () => pageTitle("Your cart"),
  component: CartPage,
});
