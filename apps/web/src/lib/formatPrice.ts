import { type Translate, useT } from "./language";

// 1200 becomes "1,200 ETB", or "1,200 ብር" in Amharic.
export const formatPrice = (etb: number, t: Translate) =>
  t("{price} ETB", { price: etb.toLocaleString("en-US") });

export function useFormatPrice() {
  const t = useT();
  return (etb: number) => formatPrice(etb, t);
}
