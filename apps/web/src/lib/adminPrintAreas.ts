import { queryOptions } from "@tanstack/react-query";
import type { InferResponseType } from "hono/client";
import { api } from "./api";

const printAreasApi = api.api.admin["print-areas"];

export type PrintArea = InferResponseType<
  typeof printAreasApi.$get,
  200
>[number];

export const adminPrintAreasQuery = queryOptions({
  queryKey: ["admin", "print-areas"],
  queryFn: async () => {
    const res = await printAreasApi.$get();
    if (!res.ok) throw new Error("Could not load the print sizes");
    return res.json();
  },
});

export async function savePrintAreas(areas: PrintArea[]) {
  const res = await printAreasApi.$put({ json: areas });
  if (!res.ok) throw new Error((await res.json()).error);
}
