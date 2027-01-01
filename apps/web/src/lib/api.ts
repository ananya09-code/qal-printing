import type { AppType } from "@qal/api";
import { hc } from "hono/client";

// Nothing was answered: no internet, or it is too slow. We can't know if the
// request arrived.
export class NoAnswerError extends Error {
  constructor() {
    super("We could not reach the shop. Check your internet and try again.");
  }
}

// So a dead connection ends in a message, and never in an endless "Sending…"
const longestWaitMs = 45_000;

async function fetchWithClearErrors(
  input: RequestInfo | URL,
  init?: RequestInit,
) {
  const signal = init?.signal ?? AbortSignal.timeout(longestWaitMs);
  const res = await fetch(input, { ...init, signal }).catch(() => {
    throw new NoAnswerError();
  });
  // When the whole server is down, the answer is a web page and not ours.
  const isOurs = res.headers.get("content-type")?.includes("json");
  if (res.status >= 500 && !isOurs) {
    throw new Error(
      "The shop is not working right now. Try again in a minute.",
    );
  }
  return res;
}

// Typed from the Hono routes: rename a field in the API and this app
// stops compiling until you update it.
export const api = hc<AppType>("/", { fetch: fetchWithClearErrors });
