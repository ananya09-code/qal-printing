import { undoRemove, useRemovedLine } from "../../lib/cart";
import { useT } from "../../lib/language";

// Shows for a few seconds after a shirt is removed.
export function UndoRemove() {
  const isRemoved = useRemovedLine() !== null;
  const t = useT();

  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30 p-4"
    >
      {isRemoved && (
        <div className="pointer-events-auto mx-auto flex max-w-110 items-center justify-between gap-4 rounded-md bg-paper py-2 pr-2 pl-5 font-bold text-ink shadow-lg shadow-black/50 light:shadow-black/15">
          {t("Removed from your cart.")}
          <button
            type="button"
            onClick={undoRemove}
            className="min-h-11 rounded-md bg-ink px-5 text-paper hover:bg-ink-light"
          >
            {t("Undo")}
          </button>
        </div>
      )}
    </div>
  );
}
