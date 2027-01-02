import { TextField } from "../../TextField";
import type { AreaInput } from "./areaInputs";
import { useT } from "../../../lib/language";

type AreaFieldsProps = {
  area: AreaInput;
  onChange: (area: AreaInput) => void;
};

// Keeps digits and one kind of decimal point, so "30,5" becomes "30.5".
const cleanNumber = (text: string) =>
  text.replace(",", ".").replace(/[^\d.]/g, "");

export function AreaFields({ area, onChange }: AreaFieldsProps) {
  const t = useT();
  return (
    <fieldset>
      <legend className="mb-2 font-bold">
        <span className="sr-only">
          {t("Size")} {area.shirtSize}
          {t(",")}{" "}
        </span>
        <span className="capitalize">{t(area.side)}</span>
      </legend>
      <div className="grid grid-cols-2 gap-3">
        <TextField
          label={t("Width, cm")}
          inputMode="decimal"
          value={area.width}
          onChange={(event) =>
            onChange({ ...area, width: cleanNumber(event.target.value) })
          }
        />
        <TextField
          label={t("Height, cm")}
          inputMode="decimal"
          value={area.height}
          onChange={(event) =>
            onChange({ ...area, height: cleanNumber(event.target.value) })
          }
        />
      </div>
    </fieldset>
  );
}
