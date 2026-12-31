// 1 becomes "1 order", and 2 becomes "2 orders".
export const countOrders = (count: number) =>
  `${count.toLocaleString("en-US")} ${count === 1 ? "order" : "orders"}`;
