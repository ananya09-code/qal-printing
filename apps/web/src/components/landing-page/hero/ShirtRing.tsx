import { Pause, Play } from "lucide-react";
import goldBand from "../../../assets/landing-page/gold-band.webp";
import { type Print, prints } from "../../../lib/prints";
import { BlankShirt } from "./BlankShirt";
import { useShirtRing } from "./useShirtRing";

// The blank shirt comes first, so it is in front when the page opens.
const ringPrints: (Print | null)[] = [
  null,
  prints.lion,
  prints.her,
  prints.gigi,
  prints.unseen,
  prints.psycho,
  prints.lauryn,
  prints.addisAbaba,
  prints.jordan,
  prints.humble,
  prints.pink,
  prints.west,
];
const DEGREES_BETWEEN_SHIRTS = 360 / ringPrints.length;

type ShirtRingProps = {
  isMoving: boolean;
  onToggleMoving: () => void;
  onPickPrint: (print: Print | null) => void;
};

// We stand inside a ring of shirts and look at the ones on the far side.
export function ShirtRing(props: ShirtRingProps) {
  const { isMoving, onToggleMoving, onPickPrint } = props;
  const { bandRef, ringRef, frontShirt, dragHandlers } = useShirtRing({
    degreesBetweenShirts: DEGREES_BETWEEN_SHIRTS,
    isMoving,
    onShirtTap: (index) => onPickPrint(ringPrints[index] ?? null),
  });

  return (
    <div
      ref={bandRef}
      {...dragHandlers}
      className="relative h-[calc(var(--ring-size)*0.6)] cursor-grab touch-pan-y overflow-hidden bg-size-[auto_100%] bg-center bg-no-repeat select-none [--ring-size:clamp(680px,59cqw,1100px)] [perspective:var(--ring-size)] active:cursor-grabbing md:h-[calc(var(--ring-size)*0.56)] md:bg-size-[100%_100%]"
      style={{ backgroundImage: `url(${goldBand})` }}
    >
      <div
        ref={ringRef}
        aria-hidden="true"
        className="absolute top-[47%] left-1/2 transform-3d will-change-transform"
      >
        {ringPrints.map((print, index) => (
          <div
            key={print?.id ?? "blank"}
            data-shirt={index}
            className="absolute top-[calc(var(--ring-size)*-0.252)] left-[calc(var(--ring-size)*-0.21)] w-[calc(var(--ring-size)*0.42)] transition-transform duration-450 ease-[cubic-bezier(0.2,0.8,0.2,1)]"
            style={{
              transform: shirtTransform(index, index === frontShirt),
            }}
          >
            {print ? (
              <img
                src={print.image}
                alt=""
                className="pointer-events-none aspect-5/6 w-full"
              />
            ) : (
              <BlankShirt />
            )}
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={onToggleMoving}
        aria-label={isMoving ? "Stop the motion" : "Start the motion"}
        className="absolute right-3 bottom-[17%] flex size-11 items-center justify-center rounded-full bg-ink motion-reduce:hidden"
      >
        {isMoving ? (
          <Pause size={18} fill="currentColor" />
        ) : (
          <Play size={18} fill="currentColor" />
        )}
      </button>
    </div>
  );
}

// The front shirt comes closer and grows.
function shirtTransform(index: number, isFront: boolean) {
  const angle = -index * DEGREES_BETWEEN_SHIRTS;
  const distance = isFront ? -0.8 : -1;
  const size = isFront ? 1.2 : 1;
  return `rotateY(${angle}deg) translateZ(calc(var(--ring-size) * ${distance})) scale(${size})`;
}
