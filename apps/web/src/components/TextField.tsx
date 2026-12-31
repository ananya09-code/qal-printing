import type { ComponentProps } from "react";

type TextFieldProps = ComponentProps<"input"> & { label: string };

export function TextField({ label, ...inputProps }: TextFieldProps) {
  return (
    <label className="block space-y-1.5">
      <span className="block text-[15px] font-semibold">{label}</span>
      <input
        className="min-h-12.5 w-full rounded-md border-[1.5px] border-field bg-ink px-3.5 py-2.5"
        {...inputProps}
      />
    </label>
  );
}
