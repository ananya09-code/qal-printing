import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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
import { buttonStyles } from "../../../buttonStyles";
import { ErrorText } from "../../../ErrorText";
import { Spinner } from "../../../Spinner";
import { TextAreaField, TextField } from "../../../TextField";
import { type PhotoChoice, savePhoto, startPhoto } from "../../PhotoField";
import { useLeaveWarning } from "../../useLeaveWarning";
import { CheckboxField } from "./CheckboxField";
import { ChoiceChips } from "./ChoiceChips";
import { ShirtPhotoFields, type ShirtPhotos } from "./ShirtPhotoFields";
import { ShirtPreview } from "./ShirtPreview";

const newShirt: ShirtDetails = {
  name: "",
  description: "",
  category: "",
  priceEtb: 0,
  colors: ["black"],
  sizes: allSizes,
  soldOutSizes: [],
  photoId: null,
  backPhotoId: null,
  closePhotoId: null,
  wornPhotoId: null,
  isVisible: true,
  isInStock: true,
};

type ShirtFormProps = { shirt?: AdminShirt; startPriceEtb?: number };

export function ShirtForm({ shirt, startPriceEtb = 0 }: ShirtFormProps) {
  const [details, setDetails] = useState<ShirtDetails>(
    shirt ?? { ...newShirt, priceEtb: startPriceEtb },
  );
  const [photos, setPhotos] = useState<ShirtPhotos>({
    photoId: startPhoto(shirt?.photoId),
    backPhotoId: startPhoto(shirt?.backPhotoId),
    closePhotoId: startPhoto(shirt?.closePhotoId),
    wornPhotoId: startPhoto(shirt?.wornPhotoId),
  });
  const [hasChanged, setHasChanged] = useState(false);
  const { leaveDialog, allowLeave } = useLeaveWarning(hasChanged);
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const categories = useCategories();

  const change = (changes: Partial<ShirtDetails>) => {
    setDetails({ ...details, ...changes });
    setHasChanged(true);
  };

  function changePhoto(name: keyof ShirtPhotos, photo: PhotoChoice) {
    setPhotos({ ...photos, [name]: photo });
    setHasChanged(true);
  }

  const saveMutation = useMutation({
    mutationFn: async () => {
      const toSave = {
        ...details,
        photoId: await savePhoto(photos.photoId),
        backPhotoId: await savePhoto(photos.backPhotoId),
        closePhotoId: await savePhoto(photos.closePhotoId),
        wornPhotoId: await savePhoto(photos.wornPhotoId),
      };
      await (shirt ? updateShirt(shirt.slug, toSave) : addShirt(toSave));
    },
    onSuccess: async () => {
      allowLeave();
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
        <TextAreaField
          label="Description"
          rows={4}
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
        <div className="space-y-1.5">
          <TextField
            label="Category (optional)"
            placeholder="Such as Music or Addis"
            list="shirt-categories"
            maxLength={30}
            value={details.category}
            onChange={(event) => change({ category: event.target.value })}
          />
          <datalist id="shirt-categories">
            {categories.map((category) => (
              <option key={category} value={category} />
            ))}
          </datalist>
          <p className="text-sm text-muted">
            The shop gets a button for each category.
          </p>
        </div>
        <ChoiceChips
          label="Colors"
          options={["black", "white"]}
          chosen={details.colors}
          onChange={(colors) => change({ colors })}
        />
        <ChoiceChips
          label="Sizes it comes in"
          options={allSizes}
          chosen={details.sizes}
          onChange={(sizes) => change({ sizes })}
        />
        <div className="divide-y divide-line">
          <CheckboxField
            label="In stock"
            hint="Turn this off when every size has run out. For one size, use the Shirts list."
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

      <div className="space-y-6">
        <ShirtPhotoFields photos={photos} onChange={changePhoto} />
        <ShirtPreview
          details={{ ...details, photoId: photos.photoId.id }}
          newPhotoUrl={photos.photoId.url}
        />
        {saveMutation.isError && (
          <ErrorText>{saveMutation.error.message}</ErrorText>
        )}
        <button
          type="submit"
          disabled={saveMutation.isPending}
          className={`${buttonStyles.gold} min-h-12.5 w-full`}
        >
          {saveMutation.isPending && <Spinner />}
          {saveMutation.isPending ? "Saving…" : "Save shirt"}
        </button>
      </div>
      {leaveDialog}
    </form>
  );
}

// The ones that other shirts have, so the owner doesn't write one in two ways
function useCategories() {
  const { data: shirts = [] } = useQuery(adminShirtsQuery);
  const names = shirts.map((shirt) => shirt.category).filter(Boolean);
  return [...new Set(names)].sort();
}
