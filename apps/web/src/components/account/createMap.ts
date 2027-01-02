import { Map, NavigationControl, setWorkerUrl } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import { cityEdges, type Pin } from "../../lib/places";
import { type Language, translate } from "../../lib/language";

// A free map that needs no key. See https://openfreemap.org
const styleUrl = "https://tiles.openfreemap.org/styles/liberty";
const longestWaitMs = 20_000;

setWorkerUrl(workerUrl);

type MapOptions = {
  container: HTMLElement;
  center: Pin;
  zoom: number;
  language: Language;
  onReady: () => void;
  // The map can't be shown. Called once at most, and never after onReady.
  onFail: () => void;
};

// Streets and places with their Amharic name, if the map knows it
function showAmharicNames(map: Map) {
  for (const layer of map.getStyle().layers) {
    if (layer.type !== "symbol") continue;
    const text = JSON.stringify(layer.layout?.["text-field"] ?? "");
    if (!text.includes("name")) continue;
    map.setLayoutProperty(layer.id, "text-field", [
      "coalesce",
      ["get", "name:am"],
      ["get", "name"],
    ]);
  }
}

// Only load this file when a map opens, because the library is large. Throws if
// the browser can't draw maps.
export function createMap(options: MapOptions) {
  const { container, center, zoom, language, onReady, onFail } = options;
  const { south, north, west, east } = cityEdges;

  const map = new Map({
    container,
    style: styleUrl,
    center: [center.longitude, center.latitude],
    zoom,
    maxBounds: [west, south, east, north],
    dragRotate: false,
    touchPitch: false,
    locale: {
      "NavigationControl.ZoomIn": translate(language, "Zoom in"),
      "NavigationControl.ZoomOut": translate(language, "Zoom out"),
      "AttributionControl.ToggleAttribution": translate(
        language,
        "Who made the map",
      ),
      "Map.Title": translate(language, "Map"),
    },
    // Keeps the place under the pin while zooming
    scrollZoom: { around: "center" },
    touchZoomRotate: { around: "center" },
  });
  map.touchZoomRotate.disableRotation();
  map.keyboard.disableRotation();
  map.addControl(new NavigationControl({ showCompass: false }));

  if (language === "am") {
    map.once("style.load", () => showAmharicNames(map));
  }

  let isSettled = false;
  function settle(answer: () => void) {
    if (isSettled) return;
    isSettled = true;
    clearTimeout(timer);
    answer();
  }
  const timer = setTimeout(() => settle(onFail), longestWaitMs);

  map.on("error", () => {
    // One missing tile is fine, but nothing works without the style.
    if (!map.getStyle()) settle(onFail);
  });
  // "load" also comes when every tile failed, and then the map is empty.
  map.on("load", () =>
    settle(map.queryRenderedFeatures().length > 0 ? onReady : onFail),
  );
  map.on("remove", () => settle(() => {}));
  return map;
}
