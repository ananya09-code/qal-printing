import type { AppType } from "@qal/api";
import { hc } from "hono/client";

// Typed from the Hono routes: rename a field in the API and this app
// stops compiling until you update it.
export const api = hc<AppType>("/");
