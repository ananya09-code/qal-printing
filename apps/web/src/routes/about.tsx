import { createFileRoute } from "@tanstack/react-router";
import { AboutPage } from "../components/about/AboutPage";
import { pageTitle } from "../lib/pageTitle";

export const Route = createFileRoute("/about")({
  head: () => pageTitle("How it works and Help"),
  component: AboutPage,
});
