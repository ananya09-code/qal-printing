import type { ShirtDetails } from "../../../../lib/adminShirts";
import { PrintCardFace } from "../../../shop/prints/PrintCardFace";
import { useT } from "../../../../lib/language";
import { useShirtDescription } from "../../../../lib/shirtText";

type ShirtPreviewProps = {
  details: ShirtDetails;
  // A photo that was chosen but not saved yet
  newPhotoUrl?: string;
};

// The real card from the shop, and the words from the shirt's own page
export function ShirtPreview({ details, newPhotoUrl }: ShirtPreviewProps) {
  const t = useT();
  const shirtDescription = useShirtDescription();
  return (
    <section className="@container space-y-3">
      <h2 className="font-bold">{t("What customers see")}</h2>
      <div className="max-w-80">
        <PrintCardFace
          shirt={{ ...details, name: details.name || t("No name yet") }}
          isLarge
          newPhotoUrl={newPhotoUrl}
        />
      </div>
      <p className="wrap-anywhere whitespace-pre-line text-muted">
        {shirtDescription(details) || t("No description yet.")}
      </p>
    </section>
  );
}
