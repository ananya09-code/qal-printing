import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { adminPricesQuery, savePrices } from "../../../lib/adminPrices";
import { formatPrice } from "../../../lib/formatPrice";
import { type Prices, pricesQuery } from "../../../lib/prices";
import { PriceField } from "./PriceField";
import { PriceForm } from "./PriceForm";

export function DesignPriceForm({ saved }: { saved: Prices }) {
  const [price, setPrice] = useState(String(saved.designPriceEtb));
  const [extra, setExtra] = useState(String(saved.secondSideEtb));
  const queryClient = useQueryClient();

  const save = useMutation({
    mutationFn: () =>
      savePrices({
        designPriceEtb: Number(price),
        secondSideEtb: Number(extra),
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries(adminPricesQuery);
      await queryClient.invalidateQueries(pricesQuery);
    },
  });

  return (
    <PriceForm
      title="Customer's own design"
      buttonText="Save price"
      save={save}
      onSubmit={() => save.mutate()}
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
      <p className="rounded-md bg-charcoal p-4">
        <b className="block">What customers pay</b>
        One side {formatPrice(Number(price))}. Both sides{" "}
        {formatPrice(Number(price) + Number(extra))}.
      </p>
    </PriceForm>
  );
}
