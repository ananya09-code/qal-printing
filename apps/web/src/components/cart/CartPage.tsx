import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { accountQuery } from "../../lib/account";
import { emptyTheCart, lineKey } from "../../lib/cart";
import { useT } from "../../lib/language";
import { type SendProgress, sendCart } from "../../lib/orders";
import { saveOrderPreviews } from "../../lib/savedDesigns";
import { countPictures, finishDesign } from "../create/finishDesign";
import { LoadError } from "../LoadError";
import { LoadingCart } from "../loading/LoadingCart";
import { LoadingPay } from "../loading/LoadingPay";
import { OrderForm } from "../order/OrderForm";
import { CartItem } from "./CartItem";
import { CartSignUp } from "./CartSignUp";
import { CartTotal } from "./CartTotal";
import { DesignItem } from "./DesignItem";
import { EmptyCart } from "./EmptyCart";
import { UndoRemove } from "./UndoRemove";
import { type CartItems, useCartItems } from "./useCartItems";

// Shirts from the shop and the customer's own designs go in one order.
function sendItems(
  note: string,
  items: CartItems,
  total: number,
  phone: string,
  onProgress: (progress: SendProgress) => void,
) {
  const designs = items.flatMap((item) =>
    item.kind === "design" && item.design ? [item.design] : [],
  );
  return sendCart({
    onProgress,
    pictureCount: designs.reduce((sum, one) => sum + countPictures(one), 0),
    contents: [
      phone,
      note,
      items.map((item) => item.line),
      // The size of the finished picture changes with almost any edit.
      designs.map((design) => [design, design.preview.file.size]),
    ],
    note,
    totalEtb: total,
    shirts: items.flatMap((item) => (item.kind === "shirt" ? [item.line] : [])),
    designs: items.flatMap((item) => {
      if (item.kind === "shirt" || !item.design) return [];
      const { design, line } = item;
      return [() => finishDesign(design, line.quantity)];
    }),
  });
}

// My orders shows these. Without them, it shows an empty shirt instead.
function savePreviews(orderId: string, items: CartItems) {
  const previews = items.flatMap((item) => {
    if (item.kind === "shirt" || !item.design) return [];
    const { color, size, preview } = item.design;
    const { quantity } = item.line;
    return [{ color, size, quantity, file: preview.file }];
  });
  if (previews.length === 0) return;
  saveOrderPreviews(orderId, previews).catch(console.error);
}

export function CartPage() {
  const { isEmpty, items, isError, retry } = useCartItems();
  const { data: account } = useQuery(accountQuery);
  const navigate = useNavigate();
  const [isSent, setIsSent] = useState(false);
  const t = useT();

  if (isSent) return <LoadingPay />;
  if (isEmpty) return <EmptyCart />;
  // If only a refresh fails, the items are still here and the form stays open.
  if (!items && !isError) return <LoadingCart />;
  if (!items) {
    return (
      <main className="page-width py-16">
        <LoadError
          text={t("We could not load your cart. Check your internet.")}
          onRetry={retry}
        />
      </main>
    );
  }

  const totalEtb = items.reduce((sum, item) => sum + item.priceEtb, 0);

  return (
    <main className="page-width grid gap-10 pt-7 pb-16 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-14 lg:pt-10">
      <section>
        <h1 className="pb-5 text-[32px] leading-[1.02] font-black font-stretch-expanded tracking-[-0.03em] uppercase">
          {t("Your cart")}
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

      {account && (
        <OrderForm
          account={account}
          problem={
            items.some((item) => item.problem)
              ? t("Fix or remove the shirts you can't order first.")
              : null
          }
          totalEtb={totalEtb}
          send={(note, onProgress) =>
            sendItems(note, items, totalEtb, account.phone, onProgress)
          }
          onSent={async (orderId) => {
            savePreviews(orderId, items);
            // First, so leaving now can't order the same shirts twice
            setIsSent(true);
            emptyTheCart();
            await navigate({ to: "/pay/$orderId", params: { orderId } });
          }}
        />
      )}
      {account === null && (
        <div className="space-y-10">
          <CartTotal shirtsEtb={totalEtb} />
          <CartSignUp />
        </div>
      )}
      <UndoRemove />
    </main>
  );
}
