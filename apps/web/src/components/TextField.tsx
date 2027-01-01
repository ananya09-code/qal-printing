import type { ComponentProps } from "react";
import { FieldProblem } from "./FieldProblem";
import { useFieldProblem } from "./useFieldProblem";

type TextFieldProps = ComponentProps<"input"> & { label: string };

const fieldStyle =
  "w-full rounded-md border-[1.5px] bg-ink px-3.5 py-2.5 border-field aria-invalid:border-error";

export function TextField({ label, onChange, ...inputProps }: TextFieldProps) {
  const { problem, handleInvalid, clear } = useFieldProblem();

  return (
    <label className="block space-y-1.5">
      <span className="block text-[15px] font-semibold">{label}</span>
      <input
        className={`min-h-12.5 ${fieldStyle}`}
        {...inputProps}
        aria-invalid={problem ? true : undefined}
        onInvalid={handleInvalid}
        onChange={(event) => {
          clear();
          onChange?.(event);
        }}
      />
      <FieldProblem text={problem} />
    </label>
  );
}

type TextAreaFieldProps = ComponentProps<"textarea"> & { label: string };

// A box for more than one line
export function TextAreaField(props: TextAreaFieldProps) {
  const { label, onChange, ...areaProps } = props;
  const { problem, handleInvalid, clear } = useFieldProblem();

  return (
    <label className="block space-y-1.5">
      <span className="block text-[15px] font-semibold">{label}</span>
      <textarea
        rows={3}
        className={`block ${fieldStyle}`}
        {...areaProps}
        aria-invalid={problem ? true : undefined}
        onInvalid={handleInvalid}
        onChange={(event) => {
          clear();
          onChange?.(event);
        }}
      />
      <FieldProblem text={problem} />
    </label>
  );
}
