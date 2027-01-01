import { type OrderItem, orderPreviewLink } from "../../../lib/adminOrders";
import { formatPrice } from "../../../lib/formatPrice";
import { Photo } from "../../Photo";
import { PrintInstructions } from "./PrintInstructions";

export function OrderedShirt({ item }: { item: OrderItem }) {
  // Only custom designs come with a file and a size to print.
  const isReadyMade = item.prints.length === 0;

  return (
    <section className="grid items-start gap-5 lg:grid-cols-[minmax(0,420px)_1fr]">
      <Photo
        src={orderPreviewLink(item.id)}
        alt={
          isReadyMade
            ? `The photo of ${item.shirtName} in the shop`
            : `The front and back of the ${item.color} shirt`
        }
        loading="lazy"
        className="aspect-5/3 w-full rounded-md bg-[#a9a69f] object-contain"
      />
      <div className="space-y-4">
        <p>
          <b className="block text-lg">{item.shirtName}</b>
          <span className="first-letter:uppercase">{item.color}</span>, size{" "}
          <b>{item.size}</b>, {item.quantity} × {formatPrice(item.unitPriceEtb)}
        </p>
        {isReadyMade && (
          <p className="text-[15px] text-muted">
            Shirt from the shop. Print it from your own file: the site only has
            this photo, not the print or its size.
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
