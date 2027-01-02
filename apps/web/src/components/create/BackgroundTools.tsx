import type { Print } from "./designHistory";
import { ChoiceButtons } from "./ChoiceButtons";
import { RangeField } from "./RangeField";
import {
  type CutOut,
  type CutOutChoice,
  removeBackground,
} from "./removeBackground";
import { useT } from "../../lib/language";

const labels = {
  keep: "No",
  around: "Around it",
  everywhere: "Everywhere",
} as const;
type Label = (typeof labels)[keyof typeof labels];

const usualStrength = 20;

type BackgroundToolsProps = {
  print: Print;
  onChange: (cutOut: CutOut | null) => void;
};

export function BackgroundTools({ print, onChange }: BackgroundToolsProps) {
  const t = useT();
  const { picture, cutOut } = print;
  const cut = (choice: CutOutChoice) =>
    onChange(removeBackground(picture.view, choice));

  function choose(label: Label) {
    const strength = cutOut?.strength ?? usualStrength;
    if (label === labels.keep) onChange(null);
    else if (label === labels.around) cut({ where: "around", strength });
    else cut({ where: "everywhere", strength });
  }

  return (
    <div className="space-y-3">
      <ChoiceButtons
        label={t("Remove the background")}
        options={Object.values(labels)}
        chosen={labels[cutOut?.where ?? "keep"]}
        format={t}
        onChoose={choose}
      />
      {cutOut && (
        <>
          <RangeField
            label={t("How much")}
            min={1}
            max={100}
            value={cutOut.strength}
            unit="%"
            onChange={(strength) => cut({ where: cutOut.where, strength })}
          />
          {!cutOut.isPlain && (
            <p role="status" className="text-[15px] font-semibold text-error">
              {t(
                "This works best on one plain color. This background has more, so look at the edges closely.",
              )}
            </p>
          )}
        </>
      )}
    </div>
  );
}
