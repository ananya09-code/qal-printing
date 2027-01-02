import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { adminShopQuery, saveDeliveryPrices } from "../../../lib/adminShop";
import { subCities } from "../../../lib/places";
import { findDeliveryPrice, type Shop, shopQuery } from "../../../lib/shop";
import { PriceField } from "./PriceField";
import { PriceForm } from "./PriceForm";
import { useT } from "../../../lib/language";

const places = Object.keys(subCities);

// What the owner typed for each place. Empty means no price yet.
const toInputs = (shop: Shop) =>
  Object.fromEntries(
    places.map((place) => [
      place,
      String(findDeliveryPrice(shop, place) ?? ""),
    ]),
  );

export function DeliveryPriceForm({ shop }: { shop: Shop }) {
  const t = useT();
  const [inputs, setInputs] = useState(() => toInputs(shop));
  const queryClient = useQueryClient();
  const saved = toInputs(shop);

  const save = useMutation({
    mutationFn: () =>
      saveDeliveryPrices(
        places.flatMap((subCity) =>
          inputs[subCity]
            ? [{ subCity, priceEtb: Number(inputs[subCity]) }]
            : [],
        ),
      ),
    onSuccess: async () => {
      await queryClient.invalidateQueries(adminShopQuery);
      await queryClient.invalidateQueries(shopQuery);
    },
  });

  return (
    <PriceForm
      title={t("Delivery")}
      buttonText={t("Save delivery prices")}
      hasChanged={places.some((place) => inputs[place] !== saved[place])}
      isSaving={save.isPending}
      error={save.error}
      doneText={save.isSuccess ? t("Delivery prices saved.") : null}
      onSubmit={() => save.mutate()}
    >
      <p>
        {t(
          "Customers see this price in the cart and pay it when the shirt arrives. Write 0 if it is free. Leave a place empty if you want to agree the price on the phone.",
        )}
      </p>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {places.map((place) => (
          <PriceField
            key={place}
            label={t(place)}
            value={inputs[place] ?? ""}
            isOptional
            onChange={(value) => {
              setInputs({ ...inputs, [place]: value });
              save.reset();
            }}
          />
        ))}
      </div>
    </PriceForm>
  );
}
