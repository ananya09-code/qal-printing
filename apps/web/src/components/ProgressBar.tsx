type ProgressBarProps = {
  // What it is doing, such as "Sending picture 2 of 3"
  text: string;
  // From 0 to 1
  part: number;
};

// How far the pictures are, because they can take a while on mobile data
export function ProgressBar({ text, part }: ProgressBarProps) {
  const percent = Math.round(part * 100);

  return (
    <div className="animate-rise-in space-y-2">
      <p className="flex justify-between gap-4 text-[15px] font-semibold">
        <span role="status">{text}</span>
        <span className="tabular-nums">{percent}%</span>
      </p>
      <div
        role="progressbar"
        aria-label={text}
        aria-valuenow={percent}
        className="h-2 overflow-hidden rounded-full bg-line"
      >
        <div
          style={{ transform: `scaleX(${part})` }}
          className="h-full origin-left rounded-full bg-(--border-color-gold) transition-transform duration-300"
        />
      </div>
    </div>
  );
}
