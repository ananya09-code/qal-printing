import { useSyncExternalStore } from "react";

export type Mode = "light" | "dark";

// The script in index.html reads the same key before the page shows, and sets
// data-mode. Without a choice, the page follows the device.
const storageKey = "qal-mode";
// The bar around the page on phones. The same as "ink" in styles.css.
const barColors = { light: "#ffffff", dark: "#0b0c0e" };
const listeners = new Set<() => void>();

const getMode = (): Mode =>
  document.documentElement.dataset.mode === "light" ? "light" : "dark";

function showMode(mode: Mode) {
  document.documentElement.dataset.mode = mode;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", barColors[mode]);
  for (const listener of listeners) listener();
}

function readChoice(): Mode | undefined {
  try {
    const choice = localStorage.getItem(storageKey);
    return choice === "light" || choice === "dark" ? choice : undefined;
  } catch {
    return undefined;
  }
}

// Storage can be turned off. Then the choice lasts until the page is closed.
let hasChosen = false;

export function setMode(mode: Mode) {
  hasChosen = true;
  try {
    localStorage.setItem(storageKey, mode);
  } catch {
    // See above.
  }
  showMode(mode);
}

// Another tab changed the mode, or the device did, for example at night.
function handleStorage({ key }: StorageEvent) {
  const choice = readChoice();
  if (key === storageKey && choice) showMode(choice);
}
function handleDevice({ matches }: MediaQueryListEvent) {
  if (!hasChosen && !readChoice()) showMode(matches ? "light" : "dark");
}

function subscribe(listener: () => void) {
  const device = window.matchMedia("(prefers-color-scheme: light)");
  listeners.add(listener);
  window.addEventListener("storage", handleStorage);
  device.addEventListener("change", handleDevice);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
    device.removeEventListener("change", handleDevice);
  };
}

export const useMode = () =>
  useSyncExternalStore(subscribe, getMode, () => "dark" as const);
