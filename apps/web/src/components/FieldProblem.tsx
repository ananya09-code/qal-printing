// What is wrong with a field or a form, in red. It shakes a little, so the eye
// finds it.
export function FieldProblem({ text }: { text: string | null }) {
  if (!text) return null;
  return (
    <span
      role="alert"
      className="block animate-shake text-[15px] font-semibold text-error"
    >
      {text}
    </span>
  );
}
