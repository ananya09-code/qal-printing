import { MapPin } from "lucide-react";
import { useState } from "react";
import type { Details } from "../../../lib/account";
import { useT } from "../../../lib/language";
import { findPin, noPlace, subCities } from "../../../lib/places";
import { SelectField } from "../../SelectField";
import { TextField } from "../../TextField";

const linkStyle = "min-h-11 font-semibold underline hover:text-gold";

type DeliveryPlace = Omit<Details, "name">;
type OrderPlaceProps = {
  place: DeliveryPlace;
  onChange: (place: DeliveryPlace) => void;
};

// Where to bring one order. The owner hears the new place on the phone, so they
// type it. It takes the place of the customer's pin, which would be wrong then.
export function OrderPlace({ place, onChange }: OrderPlaceProps) {
  const [saved] = useState(place);
  const t = useT();
  const hasPin = findPin(place) !== null;
  const typeIt = (subCity: string) =>
    onChange({ subCity, ...noPlace, landmark: "" });

  return (
    <>
      <SelectField
        label={t("Sub-city")}
        placeholder={t("Pick your sub-city")}
        options={Object.keys(subCities).map((subCity) => [subCity, t(subCity)])}
        value={place.subCity}
        onChange={typeIt}
      />
      {hasPin ? (
        <div className="flex items-center gap-3 rounded-md bg-ink px-4 py-2">
          <MapPin aria-hidden="true" className="size-5 shrink-0 text-gold" />
          <p className="min-w-0 flex-1">{t("The customer's pin on the map")}</p>
          <button
            type="button"
            onClick={() => typeIt(place.subCity)}
            className={linkStyle}
          >
            {t("Change")}
          </button>
        </div>
      ) : (
        <div>
          <TextField
            label={t("Where should we deliver?")}
            placeholder={t("A church, school, hotel or café near them")}
            autoComplete="off"
            maxLength={200}
            required
            value={place.landmark ?? ""}
            onChange={(event) =>
              onChange({ ...place, landmark: event.target.value })
            }
          />
          {findPin(saved) && (
            <button
              type="button"
              onClick={() => onChange(saved)}
              className={linkStyle}
            >
              {t("Keep the customer's pin")}
            </button>
          )}
        </div>
      )}
    </>
  );
}
