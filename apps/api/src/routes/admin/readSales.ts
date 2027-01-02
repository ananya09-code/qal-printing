import { sql } from "drizzle-orm";
import { db } from "../../db/client.ts";
import { paidEtbSql } from "../../payments/orderMoney.ts";
import type { SalesPeriod } from "./checkSalesPeriod.ts";

// Weeks start on Monday, and days at midnight in Ethiopia, not in UTC.
const localNow = sql`(now() at time zone 'Africa/Addis_Ababa')`;

const itemsEtb = sql`sum(order_items.quantity * order_items.unit_price_etb)`;

// What counts as a sale: every order that isn't cancelled, on the day it was
// placed. Its money is the price of the shirts when they were ordered, without
// delivery. We don't save when an order was paid, only how much of it. Money that
// a customer paid too much is not a sale.
const sales = sql`(
  select
    totals.*,
    least(has_paid_etb, total_etb) as paid_etb,
    total_etb - least(has_paid_etb, total_etb) as left_etb
  from (
    select
      orders.id,
      orders.is_paid,
      orders.created_at at time zone 'Africa/Addis_Ababa' as placed_at,
      ${itemsEtb} as total_etb,
      ${paidEtbSql(itemsEtb)} as has_paid_etb
    from orders
    join order_items on order_items.order_id = orders.id
    where orders.status <> 'cancelled'
    group by orders.id
  ) as totals
)`;

// How many days, weeks or months the chart shows
const periodCounts = { day: 14, week: 12, month: 12 };
const mostBestSellers = 5;

// The start of the oldest day, week or month in the chart
const firstStart = (by: SalesPeriod) =>
  sql`date_trunc(${by}::text, ${localNow}) - ${`${periodCounts[by] - 1} ${by}`}::interval`;

type Totals = { orderCount: number; paidEtb: number; toCollectEtb: number };

// Today, this week and this month. Each is compared with the one before, up to
// the same time, because a day that just started always looks bad next to a
// full one.
export async function readCurrentSales() {
  const rows = await db.execute<
    Totals & { period: SalesPeriod; previousEtb: number }
  >(sql`
    select
      period,
      count(sales.id) filter (where placed_at >= starts_at)::int
        as "orderCount",
      coalesce(sum(paid_etb) filter (where placed_at >= starts_at), 0)::float8
        as "paidEtb",
      coalesce(sum(left_etb) filter (where placed_at >= starts_at), 0)::float8
        as "toCollectEtb",
      coalesce(sum(total_etb) filter (where placed_at < ${localNow} - length), 0)::float8
        as "previousEtb"
    from (
      select
        period,
        ('1 ' || period)::interval as length,
        date_trunc(period, ${localNow}) as starts_at
      from unnest(array['day', 'week', 'month']) as period
    ) as periods
    left join ${sales} as sales on placed_at >= starts_at - length
    group by period, starts_at, length
    order by length
  `);
  return [...rows];
}

// Everything ever sold, also what is too old for the chart
export async function readAllSales() {
  const [row] = await db.execute<{
    orderCount: number;
    unpaidCount: number;
    toCollectEtb: number;
  }>(sql`
    select
      count(*)::int as "orderCount",
      count(*) filter (where not is_paid)::int as "unpaidCount",
      coalesce(sum(left_etb), 0)::float8 as "toCollectEtb"
    from ${sales} as sales
  `);
  if (!row) throw new Error("The sales were not added up");
  return row;
}

// One row for each day, week or month, oldest first, also when nothing was sold.
export async function readSalesOverTime(by: SalesPeriod) {
  const rows = await db.execute<Totals & { startsOn: string }>(sql`
    select
      to_char(starts_at, 'YYYY-MM-DD') as "startsOn",
      count(sales.id)::int as "orderCount",
      coalesce(sum(paid_etb), 0)::float8 as "paidEtb",
      coalesce(sum(left_etb), 0)::float8 as "toCollectEtb"
    from generate_series(
      ${firstStart(by)},
      date_trunc(${by}::text, ${localNow}),
      ${`1 ${by}`}::interval
    ) as starts_at
    left join ${sales} as sales on date_trunc(${by}::text, placed_at) = starts_at
    group by starts_at
    order by starts_at
  `);
  return [...rows];
}

// The shirts that sold most in the time the chart shows. Only custom designs
// have their own prints, and together they are one entry. A deleted shirt is
// found by the name on its orders.
export async function readBestSellers(by: SalesPeriod) {
  const rows = await db.execute<{
    isCustom: boolean;
    name: string;
    nameAm: string;
    color: string;
    // The newest order line, which has the picture
    itemId: string;
    soldCount: number;
    totalEtb: number;
  }>(sql`
    with lines as (
      select
        order_items.*,
        placed_at,
        exists (
          select from order_item_prints
          where order_item_prints.order_item_id = order_items.id
        ) as is_custom
      from order_items
      join ${sales} as sales on sales.id = order_items.order_id
      where placed_at >= ${firstStart(by)}
    )
    select
      is_custom as "isCustom",
      coalesce(
        max(shirts.name),
        (array_agg(shirt_name order by placed_at desc, lines.id))[1]
      ) as name,
      coalesce(max(shirts.name_am), '') as "nameAm",
      (array_agg(color order by placed_at desc, lines.id))[1] as color,
      (array_agg(lines.id order by placed_at desc, lines.id))[1] as "itemId",
      sum(quantity)::int as "soldCount",
      sum(quantity * unit_price_etb)::float8 as "totalEtb"
    from lines
    left join shirts on shirts.id = lines.shirt_id
    group by
      is_custom,
      case when not is_custom then coalesce(lines.shirt_id::text, shirt_name) end
    order by "soldCount" desc, "totalEtb" desc, name
    limit ${mostBestSellers}
  `);
  return [...rows];
}
