import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { saveShopPrice } from "../../../lib/adminPrices";
import { type AdminShirt, adminShirtsQuery } from "../../../lib/adminShirts";
import { formatPrice } from "../../../lib/formatPrice";
import { shopShirtsQuery } from "../../../lib/shirts";
import { PriceField } from "./PriceField";
import { PriceForm } from "./PriceForm";

// Gives all the ready-made shirts one price. There must be at least one shirt.
export function ShopPriceForm({ shirts }: { shirts: AdminShirt[] }) {
  const prices = shirts.map((shirt) => shirt.priceEtb);
  const lowest = Math.min(...prices);
  const highest = Math.max(...prices);
  const isSamePrice = lowest === highest;

  const [price, setPrice] = useState(isSamePrice ? String(lowest) : "");
  const queryClient = useQueryClient();

  const save = useMutation({
    mutationFn: () => saveShopPrice(Number(price)),
    onSuccess: async () => {
      await queryClient.invalidateQueries(adminShirtsQuery);
      await queryClient.invalidateQueries(shopShirtsQuery);
    },
  });

  function askFirst() {
    const isSure =
      isSamePrice ||
      window.confirm(
        `Your shirts have different prices now. Change all of them to ${formatPrice(Number(price))}?`,
      );
    if (isSure) save.mutate();
  }

  return (
    <PriceForm
      title="Shirts in the shop"
      buttonText="Change all shirts"
      save={save}
      onSubmit={askFirst}
    >
      <p className="text-muted">
        {isSamePrice
          ? `Every shirt costs ${formatPrice(lowest)} now.`
          : `Your shirts cost from ${formatPrice(lowest)} to ${formatPrice(highest)} now.`}{" "}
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
        }}
      />
    </PriceForm>
  );
}
