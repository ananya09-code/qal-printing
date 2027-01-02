import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { saveShopPrice, undoShopPrice } from "../../../lib/adminPrices";
import { type AdminShirt, adminShirtsQuery } from "../../../lib/adminShirts";
import { useFormatPrice } from "../../../lib/formatPrice";
import { shopShirtsQuery } from "../../../lib/shirts";
import { useAsk } from "../../useAsk";
import { PriceField } from "./PriceField";
import { PriceForm } from "./PriceForm";
import { useT } from "../../../lib/language";

// Gives all the ready-made shirts one price. There must be at least one shirt.
export function ShopPriceForm({ shirts }: { shirts: AdminShirt[] }) {
  const formatPrice = useFormatPrice();
  const t = useT();
  const prices = shirts.map((shirt) => shirt.priceEtb);
  const lowest = Math.min(...prices);
  const highest = Math.max(...prices);
  const isSamePrice = lowest === highest;
  const priceNow = isSamePrice
    ? formatPrice(lowest)
    : t("{lowest} to {highest}", {
        lowest: formatPrice(lowest),
        highest: formatPrice(highest),
      });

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
      title: t(
        shirts.length === 1 ? "Change 1 shirt?" : "Change {count} shirts?",
        {
          count: shirts.length,
        },
      ),
      text: (
        <p className="text-lg">
          {t("From {old} to {new}. Customers see it within a minute.", {
            old: priceNow,
            new: formatPrice(Number(price)),
          })}
        </p>
      ),
      yes: t("Change all"),
      no: t("Go back"),
    });
    if (!isSure) return;
    undo.reset();
    save.mutate(Number(price));
  }

  return (
    <>
      <PriceForm
        title={t("Shirts in the shop")}
        buttonText={t("Change all shirts")}
        hasChanged={price !== "" && !(isSamePrice && Number(price) === lowest)}
        isSaving={save.isPending || undo.isPending}
        error={save.error ?? undo.error}
        doneText={
          save.isSuccess
            ? t("All prices changed.")
            : undo.isSuccess
              ? t("The old prices are back.")
              : null
        }
        onUndo={save.data ? () => undo.mutate(save.data) : undefined}
        onSubmit={askFirst}
      >
        <p>
          {isSamePrice
            ? t("Every shirt costs {price} now.", { price: priceNow })
            : t("Your shirts cost {price} now.", { price: priceNow })}{" "}
          {t("To change only one, open it here:")}{" "}
          <Link to="/admin/shirts" className="font-semibold underline">
            {t("Shirts page")}
          </Link>
        </p>
        <PriceField
          label={t("New price for all shirts, ETB")}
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
