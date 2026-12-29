import { queryOptions } from "@tanstack/react-query";
import { isNotFound, notFound } from "@tanstack/react-router";
import { api } from "./api";

export const shirtsQuery = queryOptions({
  queryKey: ["shirts"],
  queryFn: async () => {
    const res = await api.api.shirts.$get();
    if (!res.ok) throw new Error("Could not load the shirts");
    return res.json();
  },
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
