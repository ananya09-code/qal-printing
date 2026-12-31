import { queryOptions } from "@tanstack/react-query";
import type { InferResponseType } from "hono/client";
import { api } from "./api";

const printAreasApi = api.api["print-areas"];

export type PrintArea = InferResponseType<
  typeof printAreasApi.$get,
  200
>[number];

// The largest print the owner can make on each side of each shirt size.
// Sizes the owner has not measured yet are missing.
export const printAreasQuery = queryOptions({
  queryKey: ["print-areas"],
  queryFn: async () => {
    const res = await printAreasApi.$get();
    if (!res.ok) throw new Error("Could not load the print sizes");
    return res.json();
  },
});
