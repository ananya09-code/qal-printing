import { validator } from "hono/validator";

const salesPeriods = ["day", "week", "month"] as const;
export type SalesPeriod = (typeof salesPeriods)[number];

export const checkSalesPeriod = validator("query", (query, c) => {
  const by = salesPeriods.find((period) => period === query.by);
  if (!by) return c.json({ error: "Pick day, week or month." }, 400);
  return { by };
});
