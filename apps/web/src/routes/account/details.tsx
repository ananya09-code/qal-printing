import { createFileRoute } from "@tanstack/react-router";
import { MyDetailsPage } from "../../components/account/MyDetailsPage";
import { pageTitle } from "../../lib/pageTitle";

export const Route = createFileRoute("/account/details")({
  head: () => pageTitle("My details"),
  component: MyDetailsPage,
});
