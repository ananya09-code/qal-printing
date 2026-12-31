type SelectFieldProps = {
  label: string;
  placeholder: string;
  // Each one is the value, then the text that shows.
  options: (readonly [string, string])[];
  value: string;
  onChange: (value: string) => void;
};

export function SelectField(props: SelectFieldProps) {
  const { label, placeholder, options, value, onChange } = props;

  return (
    <label className="block space-y-1.5">
      <span className="block text-[15px] font-semibold">{label}</span>
      <select
        required
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-12.5 w-full rounded-md border-[1.5px] border-field bg-ink px-3 py-2.5"
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {options.map(([optionValue, text]) => (
          <option key={optionValue} value={optionValue}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}
