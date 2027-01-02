import { Link } from "@tanstack/react-router";
import { useT } from "../../lib/language";
import { useFormatOrderNumber } from "../../lib/orders";
import { buttonStyles } from "../buttonStyles";
import { DrawnCheck } from "../DrawnCheck";
import { ReadyTime } from "../ReadyTime";
import { MyOrdersNote } from "./MyOrdersNote";

type OrderSentProps = { title: string; orderNumber: number };

export function OrderSent({ title, orderNumber }: OrderSentProps) {
  const formatOrderNumber = useFormatOrderNumber();
  const t = useT();

  return (
    <main className="page-width space-y-5 py-16 md:py-24">
      <DrawnCheck className="size-20" />
      <h1 className="text-[40px] leading-[1.02] font-black font-stretch-expanded tracking-[-0.03em] uppercase md:text-[64px]">
        {title}
      </h1>
      <p className="max-w-140 text-lg">
        {t("Your order number:")} <b>{formatOrderNumber(orderNumber)}</b>
        {t(".")} {t("We will call you to confirm it before we print.")}
      </p>
      <ReadyTime className="text-lg font-semibold" />
      <Link to="/shirts" className={`${buttonStyles.gold} min-h-12.5 px-5.5`}>
        {t("Back to the shop")}
      </Link>
      <MyOrdersNote />
    </main>
  );
}
