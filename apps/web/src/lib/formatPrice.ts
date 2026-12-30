// 1200 becomes "1,200 ETB".
export const formatPrice = (etb: number) =>
  `${etb.toLocaleString("en-US")} ETB`;
