import { isInCity, type Pin } from "../../lib/places";

const longestWaitMs = 15_000;
// Computers often only know the neighborhood.
const roughMeters = 200;

type Found = { pin?: Pin; message: string };

const askBrowser = () =>
  new Promise<GeolocationPosition>((resolve, reject) =>
    navigator.geolocation.getCurrentPosition(resolve, reject, {
      enableHighAccuracy: true,
      timeout: longestWaitMs,
      maximumAge: 60_000,
    }),
  );

// Asks the phone where it is. Never throws. Without a pin, the message says why.
export async function findMe(): Promise<Found> {
  try {
    const { coords } = await askBrowser();
    const pin = { latitude: coords.latitude, longitude: coords.longitude };
    if (!isInCity(pin)) {
      return {
        message:
          "You are outside Addis Ababa now. Move the map to the place where we should deliver.",
      };
    }
    return {
      pin,
      message:
        coords.accuracy > roughMeters
          ? "This is only roughly where you are. Move the map until the pin is on your place."
          : "Found you. Is the pin on your place? If not, move the map a little.",
    };
  } catch (error) {
    const isRefused =
      error instanceof GeolocationPositionError &&
      error.code === error.PERMISSION_DENIED;
    return {
      message: isRefused
        ? "Location is turned off for this site. Move the map to your place instead."
        : "We could not find you. Move the map to your place instead.",
    };
  }
}
