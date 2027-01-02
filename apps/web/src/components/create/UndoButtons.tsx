import { Redo2, Undo2 } from "lucide-react";
import type { Design } from "./useDesign";
import { useT } from "../../lib/language";

const buttonStyle =
  "flex size-11 items-center justify-center rounded-md bg-ink text-paper disabled:opacity-40";

export function UndoButtons({ design }: { design: Design }) {
  const t = useT();
  return (
    <>
      <button
        type="button"
        aria-label={t("Undo")}
        disabled={!design.canUndo}
        onClick={design.undo}
        className={`absolute top-3 left-3 ${buttonStyle}`}
      >
        <Undo2 size={20} />
      </button>
      <button
        type="button"
        aria-label={t("Redo")}
        disabled={!design.canRedo}
        onClick={design.redo}
        className={`absolute top-3 right-3 ${buttonStyle}`}
      >
        <Redo2 size={20} />
      </button>
    </>
  );
}
