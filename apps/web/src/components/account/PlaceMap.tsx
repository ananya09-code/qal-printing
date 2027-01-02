import { LocateFixed, MapPin } from "lucide-react";
import type { Map } from "maplibre-gl";
import { useEffect, useRef, useState } from "react";
import { useT, useLanguage } from "../../lib/language";
import type { Pin } from "../../lib/places";
import { buttonStyles } from "../buttonStyles";
import { FieldProblem } from "../FieldProblem";
import { Spinner } from "../Spinner";
import { useFieldProblem } from "../useFieldProblem";
import { findMe } from "./findMe";

const areaZoom = 13.5;
const placeZoom = 17;

type PlaceMapProps = {
  // Where the map opens. When it changes, the map flies there.
  center: Pin;
  // The center is the saved place, so open close to it.
  isSaved: boolean;
  onPick: (pin: Pin) => void;
  onFail: () => void;
};

// The pin stays in the middle, and the customer moves the map under it.
export function PlaceMap({ center, isSaved, onPick, onFail }: PlaceMapProps) {
  const language = useLanguage();
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<Map>(null);
  const [isReady, setIsReady] = useState(false);
  const [isMoving, setIsMoving] = useState(false);
  const [isFinding, setIsFinding] = useState(false);
  const [message, setMessage] = useState("");
  const t = useT();
  const { latitude, longitude } = center;

  // The map is made once. Later changes of the center are in the effect below.
  useEffect(() => {
    let isClosed = false;

    import("./createMap")
      .then(({ createMap }) => {
        if (isClosed || !containerRef.current) return;
        const map = createMap({
          container: containerRef.current,
          center: { latitude, longitude },
          zoom: isSaved ? placeZoom : areaZoom,
          language,
          onReady: () => setIsReady(true),
          onFail,
        });
        map.on("movestart", () => setIsMoving(true));
        map.on("moveend", () => setIsMoving(false));
        mapRef.current = map;
      })
      .catch(() => {
        if (!isClosed) onFail();
      });

    return () => {
      isClosed = true;
      mapRef.current?.remove();
      mapRef.current = null;
    };
  }, []);

  // MapLibre jumps instead of flying if animations are turned off.
  const flyTo = (pin: Pin, zoom: number) =>
    mapRef.current?.flyTo({ center: [pin.longitude, pin.latitude], zoom });

  const isFirstCenter = useRef(true);
  useEffect(() => {
    if (isFirstCenter.current) {
      isFirstCenter.current = false;
      return;
    }
    setMessage("");
    flyTo({ latitude, longitude }, areaZoom);
  }, [latitude, longitude]);

  async function handleFindMe() {
    setIsFinding(true);
    setMessage("");
    const found = await findMe();
    setIsFinding(false);
    setMessage(found.message);
    if (found.pin) flyTo(found.pin, placeZoom);
  }

  function handlePick() {
    const middle = mapRef.current?.getCenter();
    if (!middle) return;
    // Six decimals is about 10 cm.
    onPick({
      latitude: Number(middle.lat.toFixed(6)),
      longitude: Number(middle.lng.toFixed(6)),
    });
  }

  return (
    <div className="space-y-3">
      <button
        type="button"
        disabled={!isReady || isFinding}
        onClick={handleFindMe}
        className={`${buttonStyles.outline} min-h-12 w-full gap-2 px-4 disabled:opacity-45`}
      >
        <LocateFixed aria-hidden="true" className="size-5" />
        {t(isFinding ? "Finding you…" : "Use my current location")}
      </button>
      <p role="status" className="text-[15px]">
        {t(message || "Or move the map until the pin is on your place.")}
      </p>

      <div className="relative h-80 overflow-hidden rounded-md bg-charcoal">
        <div ref={containerRef} className="always-dark size-full text-ink" />
        {isReady ? (
          <div
            aria-hidden="true"
            className="always-dark pointer-events-none absolute inset-0"
          >
            <span className="absolute top-1/2 left-1/2 size-2 -translate-1/2 rounded-full bg-ink/50" />
            {/* The tip of the pin is the exact middle of the map. */}
            <span className="absolute bottom-1/2 left-1/2 -translate-x-1/2">
              <MapPin
                className={`size-11 animate-drop-pin fill-gold stroke-ink transition-transform duration-300 ease-[cubic-bezier(0.3,1.9,0.5,1)] ${isMoving ? "-translate-y-3" : "translate-y-1"}`}
              />
            </span>
          </div>
        ) : (
          <p className="absolute inset-0 flex items-center justify-center bg-charcoal text-muted">
            <Spinner />
            {t("Opening the map…")}
          </p>
        )}
      </div>

      <div className="relative">
        <button
          type="button"
          disabled={!isReady || isMoving}
          onClick={handlePick}
          className={`${buttonStyles.gold} min-h-12 w-full px-4 disabled:opacity-45`}
        >
          {t("Use this place")}
        </button>
        <UnfinishedCheck />
      </div>
      <p className="text-sm text-muted">
        {t(
          "We use this place only to deliver your orders. It goes to the shop by Telegram.",
        )}
      </p>
    </div>
  );
}

// Stops the form from being sent while the map is open. The text then shows
// under the button above.
function UnfinishedCheck() {
  const { problem, handleInvalid } = useFieldProblem();
  const t = useT();

  return (
    <>
      <input
        ref={(input) =>
          input?.setCustomValidity('Press "Use this place" first.')
        }
        aria-label={t("Your place on the map")}
        tabIndex={-1}
        onInvalid={handleInvalid}
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px opacity-0"
      />
      <FieldProblem text={problem} />
    </>
  );
}
