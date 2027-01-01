type RangeFieldProps = {
  label: string;
  min: number;
  max: number;
  value: number;
  unit: string;
  onChange: (value: number) => void;
};

export function RangeField(props: RangeFieldProps) {
  const { label, min, max, value, unit, onChange } = props;
  const rounded = Math.round(value);

  return (
    <label className="grid grid-cols-[104px_1fr_48px] items-center gap-3 text-[15px] font-semibold">
      {label}
      <input
        type="range"
        min={min}
        max={max}
        value={rounded}
        aria-valuetext={`${rounded}${unit}`}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-8 w-full scheme-dark accent-gold"
      />
      <span className="text-right tabular-nums">
        {rounded}
        {unit}
      </span>
    </label>
  );
}
