import { useQuery } from "@tanstack/react-query";
import { Pause, Play } from "lucide-react";
import goldBand from "../../../assets/landing-page/gold-band.webp";
import { useFormatPrice } from "../../../lib/formatPrice";
import { shirtImage } from "../../../lib/shirtImage";
import { type Shirt, shopShirtsQuery } from "../../../lib/shirts";
import { Photo } from "../../Photo";
import { BlankShirt } from "./BlankShirt";
import { useShirtRing } from "./useShirtRing";
import { useT } from "../../../lib/language";
import { useShirtName } from "../../../lib/shirtText";

const PLACES_IN_RING = 12;
const DEGREES_BETWEEN_SHIRTS = 360 / PLACES_IN_RING;

// The blank shirt comes first, so it is in front when the page opens.
// With only a few shirts in the shop, they repeat to fill the ring.
function fillRing(shirts: Shirt[]) {
  const places: (Shirt | null)[] = [null];
  while (shirts.length > 0 && places.length < PLACES_IN_RING) {
    places.push(shirts[(places.length - 1) % shirts.length]!);
  }
  return places;
}

type ShirtRingProps = {
  isMoving: boolean;
  onToggleMoving: () => void;
  onPickShirt: (shirt: Shirt | null) => void;
};

// We stand inside a ring of shirts and look at the ones on the far side.
export function ShirtRing(props: ShirtRingProps) {
  const formatPrice = useFormatPrice();
  const t = useT();
  const shirtName = useShirtName();
  const { isMoving, onToggleMoving, onPickShirt } = props;
  const { data: shirts = [] } = useQuery(shopShirtsQuery);
  const ringShirts = fillRing(shirts);

  const { bandRef, ringRef, frontShirt, dragHandlers } = useShirtRing({
    degreesBetweenShirts: DEGREES_BETWEEN_SHIRTS,
    isMoving,
    onShirtTap: (index) => onPickShirt(ringShirts[index] ?? null),
  });

  const tappedShirt = frontShirt === null ? null : ringShirts[frontShirt];

  return (
    <div
      ref={bandRef}
      {...dragHandlers}
      className="always-dark relative h-[calc(var(--ring-size)*0.6)] cursor-grab touch-pan-y overflow-hidden bg-size-[auto_100%] bg-center bg-no-repeat select-none [--ring-size:clamp(680px,59cqw,1100px)] [perspective:var(--ring-size)] active:cursor-grabbing md:h-[calc(var(--ring-size)*0.56)] md:bg-size-[100%_100%]"
      style={{ backgroundImage: `url(${goldBand})` }}
    >
      <div
        ref={ringRef}
        aria-hidden="true"
        className="absolute top-[47%] left-1/2 transform-3d will-change-transform"
      >
        {ringShirts.map((shirt, index) => (
          <div
            key={index}
            data-shirt={index}
            className="absolute top-[calc(var(--ring-size)*-0.252)] left-[calc(var(--ring-size)*-0.21)] w-[calc(var(--ring-size)*0.42)] transition-transform duration-450 ease-[cubic-bezier(0.2,0.8,0.2,1)]"
            style={{
              transform: shirtTransform(index, index === frontShirt),
            }}
          >
            {shirt ? (
              <Photo
                src={shirtImage(shirt).image}
                alt=""
                className="pointer-events-none aspect-5/6 w-full object-contain"
              />
            ) : (
              <BlankShirt />
            )}
          </div>
        ))}
      </div>

      {tappedShirt && (
        <p
          role="status"
          className="pointer-events-none absolute bottom-[15%] left-1/2 w-max max-w-[calc(100%-7.5rem)] -translate-x-1/2 rounded-md bg-ink px-4 py-2 text-center font-bold text-paper"
        >
          {shirtName(tappedShirt)}
          {t(",")} {formatPrice(tappedShirt.priceEtb)}
        </p>
      )}

      <button
        type="button"
        onClick={onToggleMoving}
        aria-label={isMoving ? t("Stop the motion") : t("Start the motion")}
        className="absolute right-3 bottom-[17%] flex size-11 items-center justify-center rounded-full bg-ink text-paper motion-reduce:hidden"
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
