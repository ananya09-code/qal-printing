import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { emptyTheCart, useCart } from "../../lib/cart";
import { sendCart } from "../../lib/orders";
import { shopShirtsQuery } from "../../lib/shirts";
import { OrderForm } from "../order/OrderForm";
import { OrderSent } from "../order/OrderSent";
import { CartItem } from "./CartItem";
import { EmptyCart } from "./EmptyCart";
import { findCartProblem } from "./findCartProblem";

export function CartPage() {
  const lines = useCart();
  const { data: shirts, isError } = useQuery(shopShirtsQuery);
  const [orderNumber, setOrderNumber] = useState<number>();

  if (lines.length === 0) {
    return orderNumber ? (
      <OrderSent title="We got your order" orderNumber={orderNumber} />
    ) : (
      <EmptyCart />
    );
  }
  // If only a refresh fails, the shirts are still here and the form stays open.
  if (!shirts) {
    return (
      <main role="status" className="page-width py-16">
        {isError
          ? "We could not load your cart. Please refresh the page."
          : "Loading your cart…"}
      </main>
    );
  }

  const items = lines.map((line) => {
    const shirt = shirts.find((shirt) => shirt.id === line.shirtId);
    return { line, shirt, problem: findCartProblem(line, shirt) };
  });
  const totalEtb = items.reduce(
    (sum, { line, shirt }) => sum + line.quantity * (shirt?.priceEtb ?? 0),
    0,
  );

  return (
    <main className="page-width grid gap-10 pt-7 pb-16 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-14 lg:pt-10">
      <section>
        <h1 className="pb-5 text-[32px] leading-[1.02] font-black font-stretch-expanded tracking-[-0.03em] uppercase">
          Your cart
        </h1>
        <ul>
          {items.map((item) => (
            <CartItem
              key={`${item.line.shirtId} ${item.line.color} ${item.line.size}`}
              {...item}
            />
          ))}
        </ul>
      </section>

      <OrderForm
        problem={
          items.some((item) => item.problem)
            ? "Remove the shirts you can't order first."
            : null
        }
        totalEtb={totalEtb}
        sendingText="Sending your order…"
        send={(customer) => sendCart({ customer, shirts: lines, totalEtb })}
        onSent={(orderNumber) => {
          setOrderNumber(orderNumber);
          emptyTheCart();
          window.scrollTo(0, 0);
        }}
      />
    </main>
  );
}
