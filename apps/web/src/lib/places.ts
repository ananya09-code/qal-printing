import type { Details } from "./account";
import type { Translate } from "./language";

// Where to deliver: a pin on the map, or a typed place when there is no pin
export type Place = Pick<Details, "landmark" | "latitude" | "longitude">;
export type Pin = { latitude: number; longitude: number };

export const noPlace: Place = {
  landmark: null,
  latitude: null,
  longitude: null,
};

// About the middle of each sub-city, where the map opens
export const subCities: Record<string, Pin> = {
  "Addis Ketema": { latitude: 9.035, longitude: 38.735 },
  "Akaky Kaliti": { latitude: 8.9, longitude: 38.785 },
  Arada: { latitude: 9.037, longitude: 38.752 },
  Bole: { latitude: 8.995, longitude: 38.8 },
  Gullele: { latitude: 9.065, longitude: 38.737 },
  Kirkos: { latitude: 9.005, longitude: 38.763 },
  "Kolfe Keranio": { latitude: 9.01, longitude: 38.695 },
  "Lemi Kura": { latitude: 9.03, longitude: 38.865 },
  Lideta: { latitude: 9.012, longitude: 38.733 },
  "Nifas Silk-Lafto": { latitude: 8.965, longitude: 38.735 },
  Yeka: { latitude: 9.035, longitude: 38.8 },
};

// For a sub-city that is no longer in the list
export const cityCenter: Pin = { latitude: 9.01, longitude: 38.76 };

// Addis Ababa and a little around it. The API refuses pins outside the same
// edges: apps/api/src/routes/account/readDetails.ts
export const cityEdges = { south: 8.78, north: 9.14, west: 38.6, east: 38.98 };

export const isInCity = ({ latitude, longitude }: Pin) =>
  latitude >= cityEdges.south &&
  latitude <= cityEdges.north &&
  longitude >= cityEdges.west &&
  longitude <= cityEdges.east;

// The pin, or null if the place was typed or is still empty
export const findPin = ({ latitude, longitude }: Place): Pin | null =>
  latitude === null || longitude === null ? null : { latitude, longitude };

// "Bole, Edna Mall", or only "Bole" when there is a pin instead
export const formatPlace = (
  { subCity, landmark }: Place & { subCity: string },
  t: Translate,
) => (landmark ? `${t(subCity)}${t(",")} ${landmark}` : t(subCity));

// Opens Google Maps, in the app on a phone
export const mapLink = ({ latitude, longitude }: Pin) =>
  `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
