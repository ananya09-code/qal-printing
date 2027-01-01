import { FieldProblem } from "./FieldProblem";
import { useFieldProblem } from "./useFieldProblem";

type SelectFieldProps = {
  label: string;
  placeholder: string;
  // Each one is the value, then the text that shows.
  options: (readonly [string, string])[];
  value: string;
  // The customer can leave it empty.
  isOptional?: boolean;
  onChange: (value: string) => void;
};

export function SelectField(props: SelectFieldProps) {
  const { label, placeholder, options, value, isOptional, onChange } = props;
  const { problem, handleInvalid, clear } = useFieldProblem();

  return (
    <label className="block space-y-1.5">
      <span className="block text-[15px] font-semibold">{label}</span>
      <select
        required={!isOptional}
        value={value}
        aria-invalid={problem ? true : undefined}
        onInvalid={handleInvalid}
        onChange={(event) => {
          clear();
          onChange(event.target.value);
        }}
        className="min-h-12.5 w-full rounded-md border-[1.5px] border-field bg-ink px-3 py-2.5 aria-invalid:border-error"
      >
        <option value="" disabled={!isOptional}>
          {placeholder}
        </option>
        {options.map(([optionValue, text]) => (
          <option key={optionValue} value={optionValue}>
            {text}
          </option>
        ))}
      </select>
      <FieldProblem text={problem} />
    </label>
  );
}
