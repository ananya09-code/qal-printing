import type { Translate } from "../../../lib/language"; // 1 becomes "1 order", and 2 becomes "2 orders".
export const countOrders = (count: number, t: Translate) =>
  t(count === 1 ? "1 order" : "{count} orders", {
    count: count.toLocaleString("en-US"),
  });
