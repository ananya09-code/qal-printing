import { Map, NavigationControl, setWorkerUrl } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import { cityEdges, type Pin } from "../../lib/places";

// A free map that needs no key. See https://openfreemap.org
const styleUrl = "https://tiles.openfreemap.org/styles/liberty";
const longestWaitMs = 20_000;

setWorkerUrl(workerUrl);

type MapOptions = {
  container: HTMLElement;
  center: Pin;
  zoom: number;
  onReady: () => void;
  // The map can't be shown. Called once at most, and never after onReady.
  onFail: () => void;
};

// Only load this file when a map opens, because the library is large. Throws if
// the browser can't draw maps.
export function createMap(options: MapOptions) {
  const { container, center, zoom, onReady, onFail } = options;
  const { south, north, west, east } = cityEdges;

  const map = new Map({
    container,
    style: styleUrl,
    center: [center.longitude, center.latitude],
    zoom,
    maxBounds: [west, south, east, north],
    dragRotate: false,
    touchPitch: false,
    // Keeps the place under the pin while zooming
    scrollZoom: { around: "center" },
    touchZoomRotate: { around: "center" },
  });
  map.touchZoomRotate.disableRotation();
  map.keyboard.disableRotation();
  map.addControl(new NavigationControl({ showCompass: false }));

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
