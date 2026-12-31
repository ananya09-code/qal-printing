type ChoiceButtonsProps<Option extends string> = {
  label: string;
  options: readonly Option[];
  chosen: string;
  onChoose: (option: Option) => void;
};

// Buttons where exactly one is on.
export function ChoiceButtons<Option extends string>(
  props: ChoiceButtonsProps<Option>,
) {
  const { label, options, chosen, onChoose } = props;

  return (
    <fieldset>
      <legend className="pb-1.5 text-[15px] font-semibold">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            aria-pressed={option === chosen}
            onClick={() => onChoose(option)}
            className="min-h-11.5 min-w-12 flex-auto rounded-md border-[1.5px] border-field px-2 font-bold first-letter:uppercase aria-pressed:border-paper aria-pressed:bg-paper aria-pressed:text-ink"
          >
            {option}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
