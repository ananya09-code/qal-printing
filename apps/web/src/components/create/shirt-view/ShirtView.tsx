import {
  type KeyboardEvent,
  type RefObject,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react";
import type { Placement } from "../../../lib/placement";
import { loadShirt } from "./loadShirt";
import { type ShirtLook, ShirtStage } from "./ShirtStage";
import type { ShirtDrawing, Side } from "./shirtTypes";

type ShirtViewProps = {
  look: ShirtLook;
  // Lets the page take a picture of the finished shirt
  stageRef: RefObject<ShirtStage | null>;
  onSideChange: (side: Side) => void;
  onPlace: (side: Side, change: Partial<Placement>) => void;
};

const arrowMoves: Record<string, [x: number, y: number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

export function ShirtView(props: ShirtViewProps) {
  const { look, stageRef, onSideChange, onPlace } = props;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [is3d, setIs3d] = useState(true);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">(
    "loading",
  );

  const handleSideChange = useEffectEvent(onSideChange);
  const handlePlace = useEffectEvent(onPlace);
  const startStage = useEffectEvent(
    (canvas: HTMLCanvasElement, shirt: ShirtDrawing) => {
      stageRef.current = new ShirtStage(canvas, shirt, look, {
        onSideChange: (side) => handleSideChange(side),
        onPlace: (side, change) => handlePlace(side, change),
      });
      setStatus("ready");
    },
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const closing = new AbortController();
    const switchToFlat = () => setIs3d(false);
    canvas.addEventListener("webglcontextlost", switchToFlat);

    loadShirt(canvas, is3d, closing.signal)
      .then((shirt) => {
        if (shirt) startStage(canvas, shirt);
        else switchToFlat();
      })
      .catch((error) => {
        if (closing.signal.aborted) return;
        console.error(error);
        setStatus("failed");
      });

    return () => {
      closing.abort();
      canvas.removeEventListener("webglcontextlost", switchToFlat);
      stageRef.current?.stop();
      stageRef.current = null;
    };
  }, [is3d, stageRef]);

  useEffect(() => stageRef.current?.show(look), [look, stageRef]);

  function handleKeyDown(event: KeyboardEvent) {
    const move = arrowMoves[event.key];
    const placement = look.prints[look.side]?.placement;
    if (!move || !placement) return;
    event.preventDefault();
    onPlace(look.side, {
      centerXPercent: placement.centerXPercent + move[0],
      centerYPercent: placement.centerYPercent + move[1],
    });
  }

  return (
    <>
      {/* A canvas can't change from 3D to flat, so the key makes a new one. */}
      <canvas
        key={String(is3d)}
        ref={canvasRef}
        tabIndex={0}
        role="img"
        aria-label={`The ${look.side} of a ${look.color} shirt with your picture. Drag the picture or use the arrow keys to move it.`}
        onKeyDown={handleKeyDown}
        className="absolute inset-0 size-full cursor-grab touch-pan-y active:cursor-grabbing"
      />
      {status !== "ready" && (
        <p
          role="status"
          className="absolute inset-0 flex items-center justify-center p-8 text-center font-semibold"
        >
          {status === "loading"
            ? "Getting your shirt…"
            : "The shirt could not load. Please reload the page."}
        </p>
      )}
    </>
  );
}
