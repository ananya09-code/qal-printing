import blankBlackShirt from "../../../../assets/shirts/blank-black.webp";
import { type PhotoChoice, PhotoField } from "../../PhotoField";
import { useT } from "../../../../lib/language";

const fields = {
  photoId: {
    label: "Front",
    hint: "The shop shows this one. Without it, the shirt is not in the shop.",
  },
  backPhotoId: { label: "Back (optional)", hint: "Also cut out." },
  closePhotoId: {
    label: "Close-up (optional)",
    hint: "The print from very near, in good light.",
  },
  wornPhotoId: {
    label: "On a person (optional)",
    hint: "A real photo, if they said yes. The first page shows it too.",
  },
};

export type ShirtPhotos = Record<keyof typeof fields, PhotoChoice>;

type ShirtPhotoFieldsProps = {
  photos: ShirtPhotos;
  onChange: (name: keyof ShirtPhotos, photo: PhotoChoice) => void;
};

export function ShirtPhotoFields(props: ShirtPhotoFieldsProps) {
  const t = useT();
  const { photos, onChange } = props;
  const names = Object.keys(fields) as (keyof ShirtPhotos)[];

  return (
    <section className="space-y-5">
      <div className="flex items-center gap-4 rounded-md bg-charcoal p-4">
        <img
          src={blankBlackShirt}
          alt={t("An example: a shirt without a background")}
          className="aspect-5/6 w-16 shrink-0 bg-gold object-contain p-1"
        />
        <p className="text-[15px]">
          <b className="block">{t("Which photo is right?")}</b>
          {t(
            "Only the shirt, seen from the front, without a background. A PNG or WebP works best.",
          )}
        </p>
      </div>
      {names.map((name) => (
        <PhotoField
          key={name}
          label={t(fields[name].label)}
          hint={t(fields[name].hint)}
          photo={photos[name]}
          onChange={(photo) => onChange(name, photo)}
        />
      ))}
    </section>
  );
}
