import { ArrowDown, ArrowUp, ArrowUpToLine } from "lucide-react";
import { useT } from "../../../../lib/language";

const buttonStyle =
  "flex size-11 items-center justify-center rounded-md border-[1.5px] border-field disabled:opacity-35";

type MoveButtonsProps = {
  name: string;
  index: number;
  count: number;
  isBusy: boolean;
  onMove: (toIndex: number) => void;
};

// Changes the place of a shirt in the shop
export function MoveButtons(props: MoveButtonsProps) {
  const t = useT();
  const { name, index, count, isBusy, onMove } = props;
  const isFirst = index === 0;

  return (
    <div className="flex gap-1 sm:gap-1.5">
      <button
        type="button"
        aria-label={t("Put {name} first", { name })}
        title={t("Put first")}
        disabled={isBusy || isFirst}
        onClick={() => onMove(0)}
        className={buttonStyle}
      >
        <ArrowUpToLine size={18} />
      </button>
      <button
        type="button"
        aria-label={t("Move {name} up", { name })}
        title={t("Move up")}
        disabled={isBusy || isFirst}
        onClick={() => onMove(index - 1)}
        className={buttonStyle}
      >
        <ArrowUp size={18} />
      </button>
      <button
        type="button"
        aria-label={t("Move {name} down", { name })}
        title={t("Move down")}
        disabled={isBusy || index === count - 1}
        onClick={() => onMove(index + 1)}
        className={buttonStyle}
      >
        <ArrowDown size={18} />
      </button>
    </div>
  );
}
