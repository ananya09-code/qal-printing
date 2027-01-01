import { ArrowDown, ArrowUp, ArrowUpToLine } from "lucide-react";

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
  const { name, index, count, isBusy, onMove } = props;
  const isFirst = index === 0;

  return (
    <div className="flex gap-1 sm:gap-1.5">
      <button
        type="button"
        aria-label={`Put ${name} first`}
        title="Put first"
        disabled={isBusy || isFirst}
        onClick={() => onMove(0)}
        className={buttonStyle}
      >
        <ArrowUpToLine size={18} />
      </button>
      <button
        type="button"
        aria-label={`Move ${name} up`}
        title="Move up"
        disabled={isBusy || isFirst}
        onClick={() => onMove(index - 1)}
        className={buttonStyle}
      >
        <ArrowUp size={18} />
      </button>
      <button
        type="button"
        aria-label={`Move ${name} down`}
        title="Move down"
        disabled={isBusy || index === count - 1}
        onClick={() => onMove(index + 1)}
        className={buttonStyle}
      >
        <ArrowDown size={18} />
      </button>
    </div>
  );
}
