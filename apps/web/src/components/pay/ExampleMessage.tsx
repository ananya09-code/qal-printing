import { useT } from "../../lib/language";

// A small drawing of the message from Telebirr, with the number in gold. The
// lines are not real words, because the real message can change.
export function ExampleMessage() {
  const t = useT();

  return (
    <figure className="flex items-center gap-4">
      <div
        aria-hidden="true"
        className="w-40 shrink-0 space-y-1.5 rounded-xl rounded-bl-none bg-ink-light p-3"
      >
        <span className="block h-1.5 w-full rounded bg-field" />
        <span className="block h-1.5 w-4/5 rounded bg-field" />
        <span className="block always-dark rounded bg-gold px-1.5 text-center text-sm font-bold tracking-wide text-ink">
          ABV1CD2EF3
        </span>
        <span className="block h-1.5 w-3/5 rounded bg-field" />
      </div>
      <figcaption className="text-sm text-muted">
        {t(
          "It is in the message from Telebirr. It has 10 letters and numbers, like ABV1CD2EF3.",
        )}
      </figcaption>
    </figure>
  );
}
