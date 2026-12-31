import { useNavigate } from "@tanstack/react-router";
import { emptyTheCart, lineKey } from "../../lib/cart";
import { type CustomerDetails, sendCart } from "../../lib/orders";
import { finishDesign } from "../create/finishDesign";
import { OrderForm } from "../order/OrderForm";
import { CartItem } from "./CartItem";
import { DesignItem } from "./DesignItem";
import { EmptyCart } from "./EmptyCart";
import { type CartItems, useCartItems } from "./useCartItems";

// Shirts from the shop and the customer's own designs go in one order.
function sendItems(customer: CustomerDetails, items: CartItems, total: number) {
  return sendCart({
    customer,
    totalEtb: total,
    shirts: items.flatMap((item) => (item.kind === "shirt" ? [item.line] : [])),
    designs: items.flatMap((item) => {
      if (item.kind === "shirt" || !item.design) return [];
      const { design, line } = item;
      return [() => finishDesign(design, line.quantity)];
    }),
  });
}

export function CartPage() {
  const { isEmpty, items, isError } = useCartItems();
  const navigate = useNavigate();

  if (isEmpty) return <EmptyCart />;
  // If only a refresh fails, the items are still here and the form stays open.
  if (!items) {
    return (
      <main role="status" className="page-width py-16">
        {isError
          ? "We could not load your cart. Please refresh the page."
          : "Loading your cart…"}
      </main>
    );
  }

  const totalEtb = items.reduce((sum, item) => sum + item.priceEtb, 0);
  const hasDesigns = items.some((item) => item.kind === "design");

  return (
    <main className="page-width grid gap-10 pt-7 pb-16 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-14 lg:pt-10">
      <section>
        <h1 className="pb-5 text-[32px] leading-[1.02] font-black font-stretch-expanded tracking-[-0.03em] uppercase">
          Your cart
        </h1>
        <ul>
          {items.map((item) =>
            item.kind === "shirt" ? (
              <CartItem
                key={lineKey(item.line)}
                line={item.line}
                shirt={item.shirt}
                problem={item.problem}
              />
            ) : (
              <DesignItem
                key={lineKey(item.line)}
                line={item.line}
                design={item.design}
                priceEtb={item.priceEtb}
                problem={item.problem}
              />
            ),
          )}
        </ul>
      </section>

      <OrderForm
        problem={
          items.some((item) => item.problem)
            ? "Fix or remove the shirts you can't order first."
            : null
        }
        totalEtb={totalEtb}
        sendingText={
          hasDesigns ? "Sending your pictures…" : "Sending your order…"
        }
        send={(customer) => sendItems(customer, items, totalEtb)}
        onSent={async (orderId) => {
          await navigate({ to: "/pay/$orderId", params: { orderId } });
          emptyTheCart();
        }}
      />
    </main>
  );
}
