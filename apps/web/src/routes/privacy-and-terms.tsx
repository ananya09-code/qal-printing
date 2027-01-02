import { createFileRoute } from "@tanstack/react-router";
import { PrivacyPage } from "../components/privacy/PrivacyPage";
import { pageTitle } from "../lib/pageTitle";

export const Route = createFileRoute("/privacy-and-terms")({
  head: () => pageTitle("Privacy and terms"),
  component: PrivacyPage,
});
