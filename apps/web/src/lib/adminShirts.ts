import { queryOptions } from "@tanstack/react-query";
import type { InferResponseType } from "hono/client";
import { api } from "./api";

const shirtsApi = api.api.admin.shirts;

export type AdminShirt = InferResponseType<typeof shirtsApi.$get, 200>[number];

export const allSizes = ["S", "M", "L", "XL", "XXL"];

// What the owner fills in. The API adds the rest.
export type ShirtDetails = Pick<
  AdminShirt,
  | "name"
  | "nameAm"
  | "description"
  | "descriptionAm"
  | "priceEtb"
  | "colors"
  | "sizes"
  | "soldOutSizes"
  | "category"
  | "categoryAm"
  | "photoId"
  | "backPhotoId"
  | "closePhotoId"
  | "wornPhotoId"
  | "isVisible"
  | "isInStock"
>;

export const adminShirtsQuery = queryOptions({
  queryKey: ["admin", "shirts"],
  queryFn: async () => {
    const res = await shirtsApi.$get();
    if (!res.ok) throw new Error("Could not load the shirts");
    return res.json();
  },
});

export async function addShirt(details: ShirtDetails) {
  const res = await shirtsApi.$post({ json: details });
  if (!res.ok) throw new Error((await res.json()).error);
}

export async function updateShirt(slug: string, details: ShirtDetails) {
  const res = await shirtsApi[":slug"].$put({ param: { slug }, json: details });
  if (!res.ok) throw new Error((await res.json()).error);
}

// Every shirt's id, in the order the shop should show them
export async function saveShirtOrder(ids: string[]) {
  const res = await shirtsApi.$put({ json: ids });
  if (!res.ok) throw new Error((await res.json()).error);
}

export async function deleteShirt(slug: string) {
  const res = await shirtsApi[":slug"].$delete({ param: { slug } });
  if (!res.ok) throw new Error((await res.json()).error);
}
