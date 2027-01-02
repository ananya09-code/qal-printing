import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { adminPricesQuery, savePrices } from "../../../lib/adminPrices";
import { useFormatPrice } from "../../../lib/formatPrice";
import { type Prices, pricesQuery } from "../../../lib/prices";
import { useAsk } from "../../useAsk";
import { PriceField } from "./PriceField";
import { PriceForm } from "./PriceForm";
import { useT } from "../../../lib/language";

export function DesignPriceForm({ saved }: { saved: Prices }) {
  const formatPrice = useFormatPrice();
  const t = useT();
  const [price, setPrice] = useState(String(saved.designPriceEtb));
  const [extra, setExtra] = useState(String(saved.secondSideEtb));
  // The prices from before the last save, until they are put back
  const [before, setBefore] = useState<Prices | null>(null);
  const { ask, askDialog } = useAsk();
  const queryClient = useQueryClient();
  const typed = {
    designPriceEtb: Number(price),
    secondSideEtb: Number(extra),
  };

  const save = useMutation({
    mutationFn: savePrices,
    onSuccess: async () => {
      await queryClient.invalidateQueries(adminPricesQuery);
      await queryClient.invalidateQueries(pricesQuery);
    },
  });

  async function askFirst() {
    const isSure = await ask({
      title: t("Change the price of own designs?"),
      text: (
        <>
          <p>
            {t("One side: {old} becomes {new}.", {
              old: formatPrice(saved.designPriceEtb),
              new: formatPrice(typed.designPriceEtb),
            })}
          </p>
          <p>
            {t("Both sides: {old} becomes {new}.", {
              old: formatPrice(saved.designPriceEtb + saved.secondSideEtb),
              new: formatPrice(typed.designPriceEtb + typed.secondSideEtb),
            })}
          </p>
        </>
      ),
      yes: t("Change it"),
      no: t("Go back"),
    });
    if (isSure) save.mutate(typed, { onSuccess: () => setBefore(saved) });
  }

  function undo() {
    if (!before) return;
    save.mutate(before, {
      onSuccess: () => {
        setPrice(String(before.designPriceEtb));
        setExtra(String(before.secondSideEtb));
        setBefore(null);
      },
    });
  }

  return (
    <>
      <PriceForm
        title={t("Customer's own design")}
        buttonText={t("Change this price")}
        hasChanged={
          typed.designPriceEtb !== saved.designPriceEtb ||
          typed.secondSideEtb !== saved.secondSideEtb
        }
        isSaving={save.isPending}
        error={save.error}
        doneText={
          save.isSuccess
            ? before
              ? t("Price changed.")
              : t("Put back.")
            : null
        }
        onUndo={before ? undo : undefined}
        onSubmit={askFirst}
      >
        <PriceField
          label={t("Price of one shirt, ETB")}
          value={price}
          onChange={(value) => {
            setPrice(value);
            save.reset();
          }}
        />
        <div className="space-y-1.5">
          <PriceField
            label={t("Extra for printing both sides, ETB")}
            value={extra}
            onChange={(value) => {
              setExtra(value);
              save.reset();
            }}
          />
          <p className="text-sm text-muted">
            {t("0 means both sides cost the same as one.")}
          </p>
        </div>
        <p>
          <b className="block">{t("What customers pay")}</b>
          {t("One side {one}. Both sides {both}.", {
            one: formatPrice(typed.designPriceEtb),
            both: formatPrice(typed.designPriceEtb + typed.secondSideEtb),
          })}
        </p>
      </PriceForm>
      {askDialog}
    </>
  );
}
