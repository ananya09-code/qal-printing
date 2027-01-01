import type { ReactNode } from "react";
import { FieldProblem } from "../FieldProblem";

type ChoiceButtonsProps<Option extends string> = {
  label: string;
  options: readonly Option[];
  chosen: string;
  // The ones that can't be picked now
  offOptions?: readonly Option[];
  // A link beside the label
  link?: ReactNode;
  // What is wrong, in red
  problem?: string | null;
  format?: (option: Option) => string;
  onChoose: (option: Option) => void;
};

// Buttons where exactly one is on.
export function ChoiceButtons<Option extends string>(
  props: ChoiceButtonsProps<Option>,
) {
  const { label, options, chosen, offOptions, link, problem, onChoose } = props;
  const { format = String } = props;

  return (
    <fieldset className="relative min-w-0">
      <legend className="pb-1.5 text-[15px] font-semibold">{label}</legend>
      {link && <div className="absolute -top-7 right-0">{link}</div>}
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={option === chosen}
            disabled={offOptions?.includes(option)}
            onClick={() => onChoose(option)}
            className={`min-h-11.5 min-w-12 flex-auto rounded-md border-[1.5px] px-2 font-bold first-letter:uppercase disabled:cursor-not-allowed disabled:border-line disabled:text-field disabled:line-through aria-pressed:border-paper aria-pressed:bg-paper aria-pressed:text-ink ${problem ? "border-error" : "border-field"}`}
          >
            {format(option)}
          </button>
        ))}
      </div>
      {problem && (
        <div className="pt-2">
          <FieldProblem text={problem} />
        </div>
      )}
    </fieldset>
  );
}
