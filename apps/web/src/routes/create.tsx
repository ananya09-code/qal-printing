import { createFileRoute } from "@tanstack/react-router";
import { CreatePage } from "../components/create/CreatePage";

export const Route = createFileRoute("/create")({ component: CreatePage });
