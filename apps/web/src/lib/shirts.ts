import { queryOptions } from "@tanstack/react-query";
import { isNotFound, notFound } from "@tanstack/react-router";
import type { InferResponseType } from "hono/client";
import { api } from "./api";

export type Shirt = InferResponseType<typeof api.api.shirts.$get, 200>[number];

// The shirts in the shop, oldest first. Shirts without a photo are left out.
export const shopShirtsQuery = queryOptions({
  queryKey: ["shirts"],
  queryFn: async () => {
    const res = await api.api.shirts.$get();
    if (!res.ok) throw new Error("Could not load the shirts");
    return res.json();
  },
  select: (shirts) => shirts.filter((shirt) => shirt.photoId),
});

export const shirtQuery = (slug: string) =>
  queryOptions({
    queryKey: ["shirts", slug],
    queryFn: async () => {
      const res = await api.api.shirts[":slug"].$get({ param: { slug } });
      if (res.status === 404) throw notFound();
      if (!res.ok) throw new Error("Could not load this shirt");
      return res.json();
    },
    retry: (count, error) => !isNotFound(error) && count < 3,
  });
