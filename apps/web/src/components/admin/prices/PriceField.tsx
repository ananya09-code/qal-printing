import { TextField } from "../../TextField";

type PriceFieldProps = {
  label: string;
  // Only digits, or empty
  value: string;
  isOptional?: boolean;
  onChange: (value: string) => void;
};

export function PriceField(props: PriceFieldProps) {
  const { label, value, isOptional, onChange } = props;

  return (
    <TextField
      label={label}
      inputMode="numeric"
      maxLength={7}
      required={!isOptional}
      value={value}
      onChange={(event) => onChange(event.target.value.replace(/\D/g, ""))}
    />
  );
}
