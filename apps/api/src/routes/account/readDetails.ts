export const readText = (value: unknown, maxLength: number) =>
  String(value ?? "")
    .trim()
    .slice(0, maxLength);

export const phoneProblem =
  "Use an Ethiopian mobile number: 09 or 07, then 8 digits.";

// "0911 22 33 44", "+251911223344" and "911223344" all become +251911223344.
export function readPhone(value: unknown) {
  const digits = String(value ?? "").replace(/[\s().-]/g, "");
  const match = /^(?:\+?251|0)?([79]\d{8})$/.exec(digits);
  return match ? `+251${match[1]}` : null;
}

// Addis Ababa and a little around it. The map in the browser has the same edges:
// apps/web/src/lib/places.ts
const cityEdges = { south: 8.78, north: 9.14, west: 38.6, east: 38.98 };

const isInCity = (latitude: unknown, longitude: unknown) =>
  typeof latitude === "number" &&
  typeof longitude === "number" &&
  latitude >= cityEdges.south &&
  latitude <= cityEdges.north &&
  longitude >= cityEdges.west &&
  longitude <= cityEdges.east;

type Details = {
  name: string;
  subCity: string;
  landmark: string | null;
  latitude: number | null;
  longitude: number | null;
};

// Who the customer is and where they live. The body can be anything until then.
// Answers the details, or what is wrong in words for the customer.
export function readDetails(
  sent: any,
): { details: Details } | { error: string } {
  const name = readText(sent?.name, 100);
  const subCity = readText(sent?.subCity, 60);
  if (!name) return { error: "Enter your name." };
  if (!subCity) return { error: "Pick your sub-city." };

  const latitude: number | null = sent?.latitude ?? null;
  const longitude: number | null = sent?.longitude ?? null;
  if (latitude !== null || longitude !== null) {
    if (!isInCity(latitude, longitude)) {
      return { error: "Put the pin on a place in Addis Ababa." };
    }
    // The pin takes the place of an older landmark.
    return { details: { name, subCity, landmark: null, latitude, longitude } };
  }

  const landmark = readText(sent?.landmark, 200);
  if (!landmark) return { error: "Pick your place on the map." };
  return { details: { name, subCity, landmark, latitude, longitude } };
}
