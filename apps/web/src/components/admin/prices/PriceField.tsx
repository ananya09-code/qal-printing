import { TextField } from "../../TextField";

type PriceFieldProps = {
  label: string;
  // Only digits, or empty
  value: string;
  onChange: (value: string) => void;
};

export function PriceField({ label, value, onChange }: PriceFieldProps) {
  return (
    <TextField
      label={label}
      inputMode="numeric"
      maxLength={7}
      required
      value={value}
      onChange={(event) => onChange(event.target.value.replace(/\D/g, ""))}
    />
  );
}
