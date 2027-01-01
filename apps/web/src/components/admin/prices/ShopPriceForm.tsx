import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { saveShopPrice, undoShopPrice } from "../../../lib/adminPrices";
import { type AdminShirt, adminShirtsQuery } from "../../../lib/adminShirts";
import { formatPrice } from "../../../lib/formatPrice";
import { shopShirtsQuery } from "../../../lib/shirts";
import { useAsk } from "../../useAsk";
import { PriceField } from "./PriceField";
import { PriceForm } from "./PriceForm";

// Gives all the ready-made shirts one price. There must be at least one shirt.
export function ShopPriceForm({ shirts }: { shirts: AdminShirt[] }) {
  const prices = shirts.map((shirt) => shirt.priceEtb);
  const lowest = Math.min(...prices);
  const highest = Math.max(...prices);
  const isSamePrice = lowest === highest;
  const priceNow = isSamePrice
    ? formatPrice(lowest)
    : `${formatPrice(lowest)} to ${formatPrice(highest)}`;

  const [price, setPrice] = useState(isSamePrice ? String(lowest) : "");
  const { ask, askDialog } = useAsk();
  const queryClient = useQueryClient();

  async function refresh() {
    await queryClient.invalidateQueries(adminShirtsQuery);
    await queryClient.invalidateQueries(shopShirtsQuery);
  }
  const save = useMutation({ mutationFn: saveShopPrice, onSuccess: refresh });
  const undo = useMutation({
    mutationFn: undoShopPrice,
    onSuccess: async () => {
      save.reset();
      setPrice("");
      await refresh();
    },
  });

  async function askFirst() {
    const isSure = await ask({
      title: `Change ${shirts.length} ${shirts.length === 1 ? "shirt" : "shirts"}?`,
      text: (
        <p className="text-lg">
          From {priceNow} to <b>{formatPrice(Number(price))}</b>. Customers see
          it within a minute.
        </p>
      ),
      yes: "Change all",
      no: "Go back",
    });
    if (!isSure) return;
    undo.reset();
    save.mutate(Number(price));
  }

  return (
    <>
      <PriceForm
        title="Shirts in the shop"
        buttonText="Change all shirts"
        hasChanged={price !== "" && !(isSamePrice && Number(price) === lowest)}
        isSaving={save.isPending || undo.isPending}
        error={save.error ?? undo.error}
        doneText={
          save.isSuccess
            ? "All prices changed."
            : undo.isSuccess
              ? "The old prices are back."
              : null
        }
        onUndo={save.data ? () => undo.mutate(save.data) : undefined}
        onSubmit={askFirst}
      >
        <p>
          {isSamePrice
            ? `Every shirt costs ${priceNow} now.`
            : `Your shirts cost ${priceNow} now.`}{" "}
          To change only one, open it on the{" "}
          <Link to="/admin/shirts" className="font-semibold underline">
            Shirts page
          </Link>
          .
        </p>
        <PriceField
          label="New price for all shirts, ETB"
          value={price}
          onChange={(value) => {
            setPrice(value);
            save.reset();
            undo.reset();
          }}
        />
      </PriceForm>
      {askDialog}
    </>
  );
}
