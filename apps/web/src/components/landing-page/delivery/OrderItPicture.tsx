import { useQuery } from "@tanstack/react-query";
import { useFormatPrice } from "../../../lib/formatPrice";
import { shopShirtsQuery } from "../../../lib/shirts";
import { useT } from "../../../lib/language";

const line =
  "flex justify-between border-t border-[#4a4f5a] py-[2.8cqw] whitespace-nowrap";
const tornEdge =
  "[clip-path:polygon(0_0,100%_0,100%_95%,92%_100%,84%_95%,76%_100%,68%_95%,60%_100%,52%_95%,44%_100%,36%_95%,28%_100%,20%_95%,12%_100%,4%_95%,0_98%)]";

// A paper receipt with a torn bottom edge. The price is the shop's price now.
export function OrderItPicture() {
  const formatPrice = useFormatPrice();
  const t = useT();
  const { data: shirts } = useQuery(shopShirtsQuery);
  const lion = shirts?.find((shirt) => shirt.slug === "lion-of-judah");

  return (
    <div className="size-full bg-paper">
      <div
        className={`absolute inset-x-[17%] top-[11%] bottom-[9%] -rotate-4 bg-ink px-[7cqw] pt-[7cqw] text-[6cqw] leading-[1.2] text-paper ${tornEdge}`}
      >
        <p className="pb-[4cqw] font-serif text-[10cqw] font-medium">
          {t("QAL")}
        </p>
        <p className={`${line} text-[8cqw] font-extrabold`}>
          {t("Lion of Judah")}
        </p>
        <p className={line}>
          {t("Black")} <b>L</b>
        </p>
        <p className={line}>
          {t("1 shirt")} {lion && <b>{formatPrice(lion.priceEtb)}</b>}
        </p>
        <p
          className={`${line} items-center gap-[2cqw] font-bold text-gold-light`}
        >
          <span className="size-[5cqw] shrink-0 rounded-full border-[1.6cqw] border-gold" />
          <span className="mr-auto">{t("Telebirr")}</span>
        </p>
      </div>
    </div>
  );
}
