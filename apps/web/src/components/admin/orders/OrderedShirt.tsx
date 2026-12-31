import { type OrderItem, orderPreviewLink } from "../../../lib/adminOrders";
import { formatPrice } from "../../../lib/formatPrice";
import { PrintInstructions } from "./PrintInstructions";

export function OrderedShirt({ item }: { item: OrderItem }) {
  return (
    <section className="grid items-start gap-5 lg:grid-cols-[minmax(0,420px)_1fr]">
      <img
        src={orderPreviewLink(item.id)}
        alt={`The front and back of the ${item.color} shirt`}
        loading="lazy"
        className="aspect-5/3 w-full rounded-md bg-[#a9a69f] object-contain"
      />
      <div className="space-y-4">
        <p>
          <b className="block text-lg">{item.shirtName}</b>
          <span className="first-letter:uppercase">{item.color}</span>, size{" "}
          <b>{item.size}</b>, {item.quantity} × {formatPrice(item.unitPriceEtb)}
        </p>
        {item.prints.map((print) => (
          <PrintInstructions key={print.id} print={print} />
        ))}
      </div>
    </section>
  );
}
