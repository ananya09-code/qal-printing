import { Fragment } from "react";
import { allSizes } from "../../../lib/adminShirts";
import type { SettingsInputs } from "./settingsInputs";

const inputStyle =
  "min-h-12 w-full rounded-md border-[1.5px] border-field bg-ink px-3";

// Keeps digits and one kind of decimal point, so "60,5" becomes "60.5".
const cleanNumber = (text: string) =>
  text.replace(",", ".").replace(/[^\d.]/g, "");

type SizeChartFieldsProps = {
  sizes: SettingsInputs["sizes"];
  onChange: (sizes: SettingsInputs["sizes"]) => void;
};

export function SizeChartFields({ sizes, onChange }: SizeChartFieldsProps) {
  return (
    <div className="grid max-w-100 grid-cols-[48px_1fr_1fr] items-center gap-3">
      <span />
      <b className="text-[15px]">Chest, cm</b>
      <b className="text-[15px]">Length, cm</b>
      {allSizes.map((size) => {
        const measures = sizes[size] ?? { chest: "", length: "" };
        return (
          <Fragment key={size}>
            <b className="text-xl font-black">{size}</b>
            {(["chest", "length"] as const).map((name) => (
              <input
                key={name}
                aria-label={`${size}, ${name} in cm`}
                inputMode="decimal"
                value={measures[name]}
                onChange={(event) =>
                  onChange({
                    ...sizes,
                    [size]: {
                      ...measures,
                      [name]: cleanNumber(event.target.value),
                    },
                  })
                }
                className={inputStyle}
              />
            ))}
          </Fragment>
        );
      })}
    </div>
  );
}
