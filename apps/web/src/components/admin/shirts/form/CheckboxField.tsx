type CheckboxFieldProps = {
  label: string;
  hint: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
};

export function CheckboxField(props: CheckboxFieldProps) {
  const { label, hint, checked, onChange } = props;

  return (
    <label className="flex cursor-pointer items-start gap-3.5 py-3.5">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="mt-px size-6 shrink-0 scheme-dark accent-gold"
      />
      <span>
        <b className="block">{label}</b>
        <span className="text-sm text-muted">{hint}</span>
      </span>
    </label>
  );
}
