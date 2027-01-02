import {
  type KeyboardEvent,
  type RefObject,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
} from "react";
import type { Placement } from "../../../lib/placement";
import { buttonStyles } from "../../buttonStyles";
import { Spinner } from "../../Spinner";
import { loadShirt } from "./loadShirt";
import { type ShirtLook, ShirtStage } from "./ShirtStage";
import type { ShirtDrawing, Side } from "./shirtTypes";
import { useT } from "../../../lib/language";

type ShirtViewProps = {
  look: ShirtLook;
  // Lets the page take a picture of the finished shirt
  stageRef: RefObject<ShirtStage | null>;
  onSideChange: (side: Side) => void;
  onSelect: (id: string) => void;
  onPlace: (side: Side, id: string, change: Partial<Placement>) => void;
};

const arrowMoves: Record<string, [x: number, y: number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

export function ShirtView(props: ShirtViewProps) {
  const t = useT();
  const { look, stageRef, onSideChange, onSelect, onPlace } = props;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [is3d, setIs3d] = useState(true);
  // Goes up when the customer presses "Try again"
  const [tries, setTries] = useState(0);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">(
    "loading",
  );

  const handleSideChange = useEffectEvent(onSideChange);
  const handleSelect = useEffectEvent(onSelect);
  const handlePlace = useEffectEvent(onPlace);
  const startStage = useEffectEvent(
    (canvas: HTMLCanvasElement, shirt: ShirtDrawing) => {
      stageRef.current = new ShirtStage(canvas, shirt, look, {
        onSideChange: (side) => handleSideChange(side),
        onSelect: (id) => handleSelect(id),
        onPlace: (side, id, change) => handlePlace(side, id, change),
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
  }, [is3d, tries, stageRef]);

  useEffect(() => stageRef.current?.show(look), [look, stageRef]);

  function handleKeyDown(event: KeyboardEvent) {
    const move = arrowMoves[event.key];
    const print = look.prints[look.side].find(
      (print) => print.id === look.selectedId,
    );
    if (!move || !print) return;
    const { id, placement } = print;
    event.preventDefault();
    onPlace(look.side, id, {
      centerXPercent: placement.centerXPercent + move[0],
      centerYPercent: placement.centerYPercent + move[1],
    });
  }

  return (
    <>
      {/* A canvas can't change from 3D to flat or start again, so the key makes a
          new one. */}
      <canvas
        key={`${is3d} ${tries}`}
        ref={canvasRef}
        tabIndex={0}
        role="img"
        aria-label={t(
          "The {side} of a {color} shirt with your pictures. Drag a picture or use the arrow keys to move it.",
          { side: t(look.side), color: t(look.color) },
        )}
        onKeyDown={handleKeyDown}
        className="absolute inset-0 size-full cursor-grab touch-pan-y active:cursor-grabbing"
      />
      {status !== "ready" && (
        <div
          role="status"
          className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-8 text-center font-semibold"
        >
          {status === "loading" ? (
            <p className="flex items-center">
              <Spinner />
              {t("Getting your shirt…")}
            </p>
          ) : (
            <>
              <p>{t("The shirt could not load. Check your internet.")}</p>
              <button
                type="button"
                onClick={() => {
                  setStatus("loading");
                  setTries(tries + 1);
                }}
                className={`${buttonStyles.gold} min-h-12 px-5`}
              >
                {t("Try again")}
              </button>
            </>
          )}
        </div>
      )}
    </>
  );
}
