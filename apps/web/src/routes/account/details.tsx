import { createFileRoute } from "@tanstack/react-router";
import { MyDetailsPage } from "../../components/account/MyDetailsPage";

export const Route = createFileRoute("/account/details")({
  component: MyDetailsPage,
});
