import { allSizes } from "../../lib/adminShirts";
import { useShop } from "../../lib/shop";
import { PhoneLink } from "../PhoneLink";
import { WhichSize } from "../size-guide/WhichSize";
import { ChoiceButtons } from "./ChoiceButtons";
import type { Design } from "./useDesign";
import { useT } from "../../lib/language";

type SizeChoiceProps = { design: Design; isMissing: boolean };

// A size that can't be printed is off before anyone picks it.
export function SizeChoice({ design, isMissing }: SizeChoiceProps) {
  const t = useT();
  const phone = useShop()?.phone;
  const { size, setSize, canPrintOn, areAreasLoading } = design;
  const offSizes = areAreasLoading
    ? []
    : allSizes.filter((size) => !canPrintOn(size));

  return (
    <div className="space-y-2">
      <ChoiceButtons
        label={t("Shirt size")}
        options={allSizes}
        offOptions={offSizes.filter((off) => off !== size)}
        chosen={size}
        link={<WhichSize />}
        problem={isMissing && !size ? t("Pick a size first") : null}
        onChoose={setSize}
      />
      {offSizes.length === allSizes.length ? (
        <div className="font-semibold text-error">
          {t("We can't print your own designs just now.")}
          {phone && <PhoneLink phone={phone} />}
        </div>
      ) : (
        offSizes.length > 0 && (
          <p className="text-sm text-muted">
            {t(
              "We can't print this design on the sizes that are crossed out yet.",
            )}
          </p>
        )
      )}
    </div>
  );
}
