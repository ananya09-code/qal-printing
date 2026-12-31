import { useEffect, useRef } from "react";
import type { Print } from "./designHistory";

const sizePx = 112;

type PictureThumbProps = {
  print: Print;
  label: string;
  isSelected: boolean;
  onSelect: () => void;
};

// A small button with one of the pictures on it
export function PictureThumb(props: PictureThumbProps) {
  const { print, label, isSelected, onSelect } = props;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const view = print.cutOut?.view ?? print.picture.view;

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const scale = sizePx / Math.max(view.width, view.height);
    canvas.width = Math.max(1, view.width * scale);
    canvas.height = Math.max(1, view.height * scale);
    context.drawImage(view, 0, 0, canvas.width, canvas.height);
  }, [view]);

  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={isSelected}
      onClick={onSelect}
      className="flex size-14 items-center justify-center rounded-md bg-[#a9a69f] p-1 aria-pressed:outline-3 aria-pressed:outline-offset-2 aria-pressed:outline-gold"
    >
      <canvas ref={canvasRef} className="max-h-full max-w-full" />
    </button>
  );
}
