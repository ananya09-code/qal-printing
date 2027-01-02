import { uploadPicture } from "../../lib/pictures";
import { shirtPhotoLink } from "../../lib/shirtImage";
import { buttonStyles } from "../buttonStyles";
import { Photo } from "../Photo";
import { useT } from "../../lib/language";

// A photo that is saved, or a new file that is not sent yet
export type PhotoChoice = { id: string | null; file?: File; url?: string };

export const startPhoto = (id: string | null = null): PhotoChoice => ({ id });

export const findPhotoLink = ({ id, url }: PhotoChoice) =>
  url ?? (id ? shirtPhotoLink(id) : undefined);

// Sends the file if there is a new one. Answers the photo's id.
export const savePhoto = async ({ id, file }: PhotoChoice) =>
  file ? await uploadPicture(file) : id;

type PhotoFieldProps = {
  label: string;
  hint: string;
  photo: PhotoChoice;
  onChange: (photo: PhotoChoice) => void;
};

// One photo to add, change or remove
export function PhotoField({ label, hint, photo, onChange }: PhotoFieldProps) {
  const t = useT();
  const link = findPhotoLink(photo);

  return (
    <div className="grid grid-cols-[88px_minmax(0,1fr)] gap-4">
      <div className="aspect-5/6 self-start overflow-hidden rounded bg-[#a9a69f]">
        {link && (
          <Photo src={link} alt={label} className="size-full object-contain" />
        )}
      </div>
      <div className="space-y-2">
        <p>
          <b className="block">{label}</b>
          <span className="text-sm text-muted">{hint}</span>
        </p>
        <div className="flex flex-wrap gap-2.5">
          <label
            className={`${buttonStyles.outline} min-h-11 cursor-pointer px-4 text-[15px] has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-gold`}
          >
            {link ? t("Change") : t("Add a photo")}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              aria-label={`${label}: ${link ? t("Change") : t("Add a photo")}`}
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) {
                  onChange({ id: null, file, url: URL.createObjectURL(file) });
                }
                // Lets the owner pick the same file again after removing it.
                event.target.value = "";
              }}
            />
          </label>
          {link && (
            <button
              type="button"
              aria-label={`${label}: ${t("Remove")}`}
              onClick={() => onChange(startPhoto())}
              className="min-h-11 px-2 text-[15px] font-bold text-error underline underline-offset-4"
            >
              {t("Remove")}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
