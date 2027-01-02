import { type OrderItem, orderPreviewLink } from "../../../lib/adminOrders";
import { useFormatPrice } from "../../../lib/formatPrice";
import { Photo } from "../../Photo";
import { PrintInstructions } from "./PrintInstructions";
import { useT } from "../../../lib/language";
import { useShirtName } from "../../../lib/shirtText";

export function OrderedShirt({ item }: { item: OrderItem }) {
  const shirtName = useShirtName();
  const formatPrice = useFormatPrice();
  const t = useT();
  const name = shirtName({
    name: item.shirtName,
    nameAm: item.shirtNameAm ?? "",
  });
  // Only custom designs come with a file and a size to print.
  const isReadyMade = item.prints.length === 0;

  return (
    <section className="grid items-start gap-5 lg:grid-cols-[minmax(0,420px)_1fr]">
      <Photo
        src={orderPreviewLink(item.id)}
        alt={
          isReadyMade
            ? t("The photo of {name} in the shop", { name })
            : t("The front and back of the {color} shirt", {
                color: t(item.color),
              })
        }
        loading="lazy"
        className="aspect-5/3 w-full rounded-md bg-[#a9a69f] object-contain"
      />
      <div className="space-y-4">
        <p>
          <b className="block text-lg">{name}</b>
          <span className="inline-block first-letter:uppercase">
            {t("{color}, size {size}", {
              color: t(item.color),
              size: item.size,
            })}
          </span>
          {t(",")} {item.quantity} × {formatPrice(item.unitPriceEtb)}
        </p>
        {isReadyMade && (
          <p className="text-[15px] text-muted">
            {t(
              "Shirt from the shop. Print it from your own file: the site only has this photo, not the print or its size.",
            )}
          </p>
        )}
        {item.prints.map((print) => (
          <PrintInstructions
            key={print.id}
            print={print}
            countOnSide={
              item.prints.filter(({ side }) => side === print.side).length
            }
          />
        ))}
      </div>
    </section>
  );
}
