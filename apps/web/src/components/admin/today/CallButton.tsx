import { Phone } from "lucide-react";
import { formatPhone } from "../../../lib/account";
import type { AdminOrder } from "../../../lib/adminOrders";
import { buttonStyles } from "../../buttonStyles";

export function CallButton({ order }: { order: AdminOrder }) {
  return (
    <a
      href={`tel:${order.phone}`}
      aria-label={`Call ${order.customerName}, ${formatPhone(order.phone)}`}
      className={`${buttonStyles.outline} min-h-11 gap-2 px-3.5 text-[15px] whitespace-nowrap`}
    >
      <Phone aria-hidden="true" className="size-4" />
      {formatPhone(order.phone)}
    </a>
  );
}
