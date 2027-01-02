import { type AdminOrder, orderPreviewLink } from "../../../lib/adminOrders";
import { Photo } from "../../Photo";
import { useT } from "../../../lib/language";
import { useShirtName } from "../../../lib/shirtText";

// Every shirt of the order with its own picture, so nobody prints a wrong one
export function ShirtsToPrint({ items }: Pick<AdminOrder, "items">) {
  const t = useT();
  const shirtName = useShirtName();
  return (
    <ul className="space-y-2.5">
      {items.map((item) => (
        <li key={item.id} className="flex items-center gap-3.5">
          <Photo
            src={orderPreviewLink(item.id)}
            alt=""
            loading="lazy"
            className="aspect-5/3 w-36 shrink-0 rounded bg-[#a9a69f] object-contain"
          />
          <span className="min-w-0 wrap-anywhere">
            <b className="block">
              {item.quantity} ×{" "}
              {shirtName({
                name: item.shirtName,
                nameAm: item.shirtNameAm ?? "",
              })}
            </b>
            {t(item.color)}
            {t(",")} <b>{item.size}</b>
          </span>
        </li>
      ))}
    </ul>
  );
}
