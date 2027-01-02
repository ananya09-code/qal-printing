import { useT } from "../../../../lib/language";
type ChoiceChipsProps = {
  label: string;
  options: string[];
  chosen: string[];
  onChange: (chosen: string[]) => void;
};

// Buttons where more than one can be on.
export function ChoiceChips(props: ChoiceChipsProps) {
  const t = useT();
  const { label, options, chosen, onChange } = props;

  const toggle = (option: string) =>
    onChange(
      chosen.includes(option)
        ? chosen.filter((other) => other !== option)
        : [...chosen, option],
    );

  return (
    <fieldset>
      <legend className="pb-1.5 text-[15px] font-semibold">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={chosen.includes(option)}
            onClick={() => toggle(option)}
            className="min-h-11.5 min-w-12 rounded-md border-[1.5px] border-field px-3.5 font-bold first-letter:uppercase aria-pressed:border-paper aria-pressed:bg-paper aria-pressed:text-ink"
          >
            {t(option)}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
