import { type InvalidEvent, useState } from "react";
import { useT } from "../lib/language";

type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

// What is wrong, in our own simple words. The browser's words can be in another
// language.
function describe(field: Field) {
  const { validity } = field;
  if (validity.customError) return field.validationMessage;
  if (validity.valueMissing) return "Fill this in.";
  if (validity.tooShort && "minLength" in field) {
    return `Use at least ${field.minLength} characters.`;
  }
  if (validity.typeMismatch) return "Check this. Something is missing.";
  return field.title || "Check this.";
}

// Shows a problem in red under the field, and not in the browser's own bubble.
// Call clear when the customer changes the field.
export function useFieldProblem() {
  const [problem, setProblem] = useState<string | null>(null);
  const t = useT();

  function handleInvalid(event: InvalidEvent<Field>) {
    event.preventDefault();
    const field = event.currentTarget;
    setProblem(describe(field));
    const first = field.form?.querySelector(
      "input:invalid, select:invalid, textarea:invalid",
    );
    if (first === field) field.focus();
  }

  return {
    problem: problem && t(problem),
    handleInvalid,
    clear: () => setProblem(null),
  };
}
