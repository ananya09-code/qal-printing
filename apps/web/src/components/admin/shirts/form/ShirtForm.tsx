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
import { useT, useErrorText } from "../../../../lib/language";
import { translate } from "../../../../lib/language";

const newShirt: ShirtDetails = {
  name: "",
  nameAm: "",
  description: "",
  descriptionAm: "",
  category: "",
  categoryAm: "",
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
  const errorText = useErrorText();
  const t = useT();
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
          label={t("Name")}
          required
          value={details.name}
          onChange={(event) => change({ name: event.target.value })}
        />
        <TextField
          label={t("Name in Amharic (optional)")}
          lang="am"
          placeholder={amharicOf(details.name)}
          value={details.nameAm}
          onChange={(event) => change({ nameAm: event.target.value })}
        />
        <TextAreaField
          label={t("Description")}
          rows={4}
          value={details.description}
          onChange={(event) => change({ description: event.target.value })}
        />
        <TextAreaField
          label={t("Description in Amharic (optional)")}
          lang="am"
          rows={4}
          placeholder={amharicOf(details.description)}
          value={details.descriptionAm}
          onChange={(event) => change({ descriptionAm: event.target.value })}
        />
        <TextField
          label={t("Price, ETB")}
          inputMode="numeric"
          required
          value={details.priceEtb || ""}
          onChange={(event) =>
            change({ priceEtb: Number(event.target.value.replace(/\D/g, "")) })
          }
        />
        <div className="space-y-1.5">
          <TextField
            label={t("Category (optional)")}
            placeholder={t("Such as Music or Addis")}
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
            {t("The shop gets a button for each category.")}
          </p>
        </div>
        {details.category && (
          <TextField
            label={t("Category in Amharic (optional)")}
            lang="am"
            maxLength={30}
            placeholder={amharicOf(details.category)}
            value={details.categoryAm}
            onChange={(event) => change({ categoryAm: event.target.value })}
          />
        )}
        <ChoiceChips
          label={t("Colors")}
          options={["black", "white"]}
          chosen={details.colors}
          onChange={(colors) => change({ colors })}
        />
        <ChoiceChips
          label={t("Sizes it comes in")}
          options={allSizes}
          chosen={details.sizes}
          onChange={(sizes) => change({ sizes })}
        />
        <div className="divide-y divide-line">
          <CheckboxField
            label={t("In stock")}
            hint={t(
              "Turn this off when every size has run out. For one size, use the Shirts list.",
            )}
            checked={details.isInStock}
            onChange={(isInStock) => change({ isInStock })}
          />
          <CheckboxField
            label={t("Show in the shop")}
            hint={t("Turn this off to hide the shirt from customers.")}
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
          <ErrorText>{errorText(saveMutation.error)}</ErrorText>
        )}
        <button
          type="submit"
          disabled={saveMutation.isPending}
          className={`${buttonStyles.gold} min-h-12.5 w-full`}
        >
          {saveMutation.isPending && <Spinner />}
          {saveMutation.isPending ? t("Saving…") : t("Save shirt")}
        </button>
      </div>
      {leaveDialog}
    </form>
  );
}

// What customers see in Amharic when the owner leaves the box empty
const amharicOf = (text: string) => translate("am", text);

// The ones that other shirts have, so the owner doesn't write one in two ways
function useCategories() {
  const { data: shirts = [] } = useQuery(adminShirtsQuery);
  const names = shirts.map((shirt) => shirt.category).filter(Boolean);
  return [...new Set(names)].sort();
}
