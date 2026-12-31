import { queryOptions } from "@tanstack/react-query";
import type { InferResponseType } from "hono/client";
import { api } from "./api";

const salesApi = api.api.admin.sales;

export type AdminSales = InferResponseType<typeof salesApi.$get, 200>;
export type SalesPeriod = AdminSales["current"][number]["period"];
export type CurrentSales = AdminSales["current"][number];
export type PeriodSales = AdminSales["overTime"][number];
export type BestSeller = AdminSales["bestSellers"][number];

export const salesPeriods: SalesPeriod[] = ["day", "week", "month"];

export const adminSalesQuery = (by: SalesPeriod) =>
  queryOptions({
    queryKey: ["admin", "sales", by],
    queryFn: async () => {
      const res = await salesApi.$get({ query: { by } });
      if (!res.ok) throw new Error("Could not load the sales");
      return res.json();
    },
    // Only long enough to not load twice when the page opens. An order that was
    // just marked as paid must show right away.
    staleTime: 2_000,
  });

type Money = { paidEtb: number; toCollectEtb: number };

export const totalEtb = ({ paidEtb, toCollectEtb }: Money) =>
  paidEtb + toCollectEtb;
