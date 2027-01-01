import { MapPin } from "lucide-react";
import { findPin, mapLink, type Place } from "../../lib/places";
import { buttonStyles } from "../buttonStyles";

// Shows nothing for an order without a pin.
export function MapButton({ place }: { place: Place }) {
  const pin = findPin(place);
  if (!pin) return null;

  return (
    <a
      href={mapLink(pin)}
      target="_blank"
      rel="noreferrer"
      className={`${buttonStyles.outline} min-h-11 gap-2 px-3.5 text-[15px] whitespace-nowrap`}
    >
      <MapPin aria-hidden="true" className="size-4" />
      Open in Google Maps
    </a>
  );
}
