import { Link } from "@tanstack/react-router";
import { formatOrderNumber } from "../../lib/orders";
import { buttonStyles } from "../buttonStyles";
import { TrackOrderNote } from "./TrackOrderNote";

type OrderSentProps = { title: string; orderNumber: number };

export function OrderSent({ title, orderNumber }: OrderSentProps) {
  return (
    <main className="page-width space-y-5 py-16 md:py-24">
      <h1 className="text-[40px] leading-[1.02] font-black font-stretch-expanded tracking-[-0.03em] uppercase md:text-[64px]">
        {title}
      </h1>
      <p className="max-w-140 text-lg">
        Your order is <b>{formatOrderNumber(orderNumber)}</b>. Keep this number.
        We will call you to confirm it before we print.
      </p>
      <Link to="/shirts" className={`${buttonStyles.gold} min-h-12.5 px-5.5`}>
        Back to the shop
      </Link>
      <TrackOrderNote />
    </main>
  );
}
