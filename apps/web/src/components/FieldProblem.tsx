// What is wrong with a field or a form, in red
export function FieldProblem({ text }: { text: string | null }) {
  if (!text) return null;
  return (
    <span
      role="alert"
      className="block text-[15px] font-semibold text-error"
    >
      {text}
    </span>
  );
}
