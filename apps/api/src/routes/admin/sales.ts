import { Hono } from "hono";
import { checkSalesPeriod } from "./checkSalesPeriod.ts";
import {
  readAllSales,
  readBestSellers,
  readCurrentSales,
  readSalesOverTime,
} from "./readSales.ts";

export const adminSalesRoutes = new Hono()
  // Only totals, never who ordered.
  .get("/", checkSalesPeriod, async (c) => {
    const { by } = c.req.valid("query");
    const [current, all, overTime, bestSellers] = await Promise.all([
      readCurrentSales(),
      readAllSales(),
      readSalesOverTime(by),
      readBestSellers(by),
    ]);
    return c.json({ current, all, overTime, bestSellers }, 200);
  });
