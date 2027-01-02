import { MapPin } from "lucide-react";
import { useState } from "react";
import { useLanguage, useT } from "../../lib/language";
import {
  cityCenter,
  findPin,
  noPlace,
  type Place,
  subCities,
} from "../../lib/places";
import { TextField } from "../TextField";
import { PlaceMap } from "./PlaceMap";

const linkStyle = "min-h-11 font-semibold underline hover:text-gold";

type PlacePickerProps = {
  subCity: string;
  place: Place;
  onChange: (place: Place) => void;
};

// Opens the map until there is a place. Only if the map doesn't load, the
// customer types the place instead.
export function PlacePicker({ subCity, place, onChange }: PlacePickerProps) {
  const [isChanging, setIsChanging] = useState(false);
  const [isMapBroken, setIsMapBroken] = useState(false);
  const t = useT();
  const language = useLanguage();
  const pin = findPin(place);
  const isEmpty = !pin && !place.landmark;

  if (isMapBroken) {
    return (
      <div className="space-y-1">
        <TextField
          label={t("Where should we deliver?")}
          placeholder={t("A church, school, hotel or café near you")}
          maxLength={200}
          required
          value={place.landmark ?? ""}
          onChange={(event) =>
            onChange({ ...noPlace, landmark: event.target.value })
          }
        />
        <p className="text-sm text-muted">
          {t("The map did not load, so please type it.")}{" "}
          <button
            type="button"
            onClick={() => {
              setIsMapBroken(false);
              setIsChanging(true);
            }}
            className={linkStyle}
          >
            {t("Try the map again")}
          </button>
        </p>
        {pin && (
          <button
            type="button"
            onClick={() => {
              setIsMapBroken(false);
              setIsChanging(false);
            }}
            className={linkStyle}
          >
            {t("Keep the saved place")}
          </button>
        )}
      </div>
    );
  }

  if (!isEmpty && !isChanging) {
    return (
      <div className="flex items-center gap-3 rounded-md bg-charcoal px-4 py-2">
        <MapPin aria-hidden="true" className="size-5 shrink-0 text-gold" />
        <p role="status" className="min-w-0 flex-1 wrap-anywhere">
          {pin ? t("Place saved") : place.landmark}
        </p>
        <button
          type="button"
          onClick={() => setIsChanging(true)}
          className={linkStyle}
        >
          {t(pin ? "Change" : "Use the map")}
        </button>
      </div>
    );
  }

  return (
    <div className="grid animate-open-down grid-rows-[1fr]">
      <div className="min-h-0 overflow-hidden">
        <PlaceMap
          // The map writes its own words once, so a new language needs a new map.
          key={language}
          center={pin ?? subCities[subCity] ?? cityCenter}
          isSaved={pin !== null}
          onPick={(picked) => {
            onChange({ landmark: null, ...picked });
            setIsChanging(false);
          }}
          onFail={() => setIsMapBroken(true)}
        />
        {!isEmpty && (
          <button
            type="button"
            onClick={() => setIsChanging(false)}
            className={linkStyle}
          >
            {t("Keep the saved place")}
          </button>
        )}
      </div>
    </div>
  );
}
