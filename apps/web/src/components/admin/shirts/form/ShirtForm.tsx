import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { type FormEvent, useState } from "react";
import {
  addShirt,
  type AdminShirt,
  adminShirtsQuery,
  allSizes,
  type ShirtDetails,
  updateShirt,
} from "../../../../lib/adminShirts";
import { uploadPicture } from "../../../../lib/pictures";
import { buttonStyles } from "../../../buttonStyles";
import { TextField } from "../../../TextField";
import { CheckboxField } from "./CheckboxField";
import { ChoiceChips } from "./ChoiceChips";
import { PhotoField } from "./PhotoField";
import { ShirtPreview } from "./ShirtPreview";

const newShirt: ShirtDetails = {
  name: "",
  description: "",
  priceEtb: 0,
  colors: ["black"],
  sizes: allSizes,
  photoId: null,
  isVisible: true,
  isInStock: true,
};

type ShirtFormProps = { shirt?: AdminShirt; startPriceEtb?: number };

export function ShirtForm({ shirt, startPriceEtb = 0 }: ShirtFormProps) {
  const [details, setDetails] = useState<ShirtDetails>(
    shirt ?? { ...newShirt, priceEtb: startPriceEtb },
  );
  const [newPhoto, setNewPhoto] = useState<{ file: File; url: string }>();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const change = (changes: Partial<ShirtDetails>) =>
    setDetails({ ...details, ...changes });

  const saveMutation = useMutation({
    mutationFn: async () => {
      const photoId = newPhoto
        ? await uploadPicture(newPhoto.file)
        : details.photoId;
      const toSave = { ...details, photoId };
      await (shirt ? updateShirt(shirt.slug, toSave) : addShirt(toSave));
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries(adminShirtsQuery);
      await navigate({ to: "/admin/shirts" });
    },
  });

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    saveMutation.mutate();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid items-start gap-9 md:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-16"
    >
      <div className="space-y-5">
        <TextField
          label="Name"
          required
          value={details.name}
          onChange={(event) => change({ name: event.target.value })}
        />
        <TextField
          label="Description"
          value={details.description}
          onChange={(event) => change({ description: event.target.value })}
        />
        <TextField
          label="Price, ETB"
          inputMode="numeric"
          required
          value={details.priceEtb || ""}
          onChange={(event) =>
            change({ priceEtb: Number(event.target.value.replace(/\D/g, "")) })
          }
        />
        <ChoiceChips
          label="Colors"
          options={["black", "white"]}
          chosen={details.colors}
          onChange={(colors) => change({ colors })}
        />
        <ChoiceChips
          label="Sizes"
          options={allSizes}
          chosen={details.sizes}
          onChange={(sizes) => change({ sizes })}
        />
        <div className="divide-y divide-line">
          <CheckboxField
            label="In stock"
            hint="Turn this off when you run out."
            checked={details.isInStock}
            onChange={(isInStock) => change({ isInStock })}
          />
          <CheckboxField
            label="Show in the shop"
            hint="Turn this off to hide the shirt from customers."
            checked={details.isVisible}
            onChange={(isVisible) => change({ isVisible })}
          />
        </div>
      </div>

      <div className="space-y-4.5">
        <ShirtPreview details={details} newPhotoUrl={newPhoto?.url} />
        <PhotoField
          hasPhoto={Boolean(newPhoto || details.photoId)}
          onChoose={(file) =>
            setNewPhoto({ file, url: URL.createObjectURL(file) })
          }
          onRemove={() => {
            setNewPhoto(undefined);
            change({ photoId: null });
          }}
        />
        {saveMutation.isError && (
          <p role="alert" className="text-[15px] font-semibold text-error">
            {saveMutation.error.message}
          </p>
        )}
        <button
          type="submit"
          disabled={saveMutation.isPending}
          className={`${buttonStyles.gold} min-h-12.5 w-full`}
        >
          {saveMutation.isPending ? "Saving…" : "Save shirt"}
        </button>
      </div>
    </form>
  );
}
