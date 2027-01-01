import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { adminPricesQuery, savePrices } from "../../../lib/adminPrices";
import { formatPrice } from "../../../lib/formatPrice";
import { type Prices, pricesQuery } from "../../../lib/prices";
import { useAsk } from "../../useAsk";
import { PriceField } from "./PriceField";
import { PriceForm } from "./PriceForm";

export function DesignPriceForm({ saved }: { saved: Prices }) {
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
      title: "Change the price of own designs?",
      text: (
        <>
          <p>
            One side: {formatPrice(saved.designPriceEtb)} becomes{" "}
            <b>{formatPrice(typed.designPriceEtb)}</b>.
          </p>
          <p>
            Both sides:{" "}
            {formatPrice(saved.designPriceEtb + saved.secondSideEtb)} becomes{" "}
            <b>{formatPrice(typed.designPriceEtb + typed.secondSideEtb)}</b>.
          </p>
        </>
      ),
      yes: "Change it",
      no: "Go back",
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
        title="Customer's own design"
        buttonText="Change this price"
        hasChanged={
          typed.designPriceEtb !== saved.designPriceEtb ||
          typed.secondSideEtb !== saved.secondSideEtb
        }
        isSaving={save.isPending}
        error={save.error}
        doneText={
          save.isSuccess ? (before ? "Price changed." : "Put back.") : null
        }
        onUndo={before ? undo : undefined}
        onSubmit={askFirst}
      >
        <PriceField
          label="Price of one shirt, ETB"
          value={price}
          onChange={(value) => {
            setPrice(value);
            save.reset();
          }}
        />
        <div className="space-y-1.5">
          <PriceField
            label="Extra for printing both sides, ETB"
            value={extra}
            onChange={(value) => {
              setExtra(value);
              save.reset();
            }}
          />
          <p className="text-sm text-muted">
            0 means both sides cost the same as one.
          </p>
        </div>
        <p>
          <b className="block">What customers pay</b>
          One side {formatPrice(typed.designPriceEtb)}. Both sides{" "}
          {formatPrice(typed.designPriceEtb + typed.secondSideEtb)}.
        </p>
      </PriceForm>
      {askDialog}
    </>
  );
}
