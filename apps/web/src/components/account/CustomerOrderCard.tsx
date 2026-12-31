import type { CustomerOrder } from "../../lib/account";
import { formatPrice } from "../../lib/formatPrice";
import { formatOrderNumber } from "../../lib/orders";
import { shirtImage } from "../../lib/shirtImage";
import { OrderSteps } from "./OrderSteps";

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

export function CustomerOrderCard({ order }: { order: CustomerOrder }) {
  const { orderNumber, createdAt, status, isPaid, totalEtb, shirts } = order;

  return (
    <li className="space-y-4 border-t border-line py-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h2 className="text-xl font-extrabold">
          {formatOrderNumber(orderNumber)}
        </h2>
        <p className="text-muted">{formatDate(createdAt)}</p>
      </div>

      <OrderSteps status={status} />

      <ul className="space-y-3">
        {shirts.map((shirt, index) => {
          const { image, background } = shirtImage({
            colors: [shirt.color],
            photoId: shirt.photoId,
          });
          return (
            <li key={index} className="flex items-center gap-4">
              <img
                src={image}
                alt=""
                loading="lazy"
                className={`aspect-5/6 w-18 shrink-0 rounded-md object-contain p-1.5 ${background}`}
              />
              <p className="wrap-anywhere">
                <b className="block">{shirt.name}</b>
                <span className="text-muted">
                  <span className="inline-block first-letter:uppercase">
                    {shirt.color}
                  </span>
                  , size {shirt.size}, {shirt.quantity}{" "}
                  {shirt.quantity === 1 ? "shirt" : "shirts"}
                </span>
              </p>
            </li>
          );
        })}
      </ul>

      <p className="flex flex-wrap justify-between gap-x-4 font-bold">
        <span>{formatPrice(totalEtb)}, without delivery</span>
        {/* A cancelled order must not look like it still needs paying. */}
        {(isPaid || status !== "cancelled") && (
          <span className={isPaid ? "text-gold" : "text-muted"}>
            {isPaid ? "Paid" : "Not paid yet"}
          </span>
        )}
      </p>
    </li>
  );
}
