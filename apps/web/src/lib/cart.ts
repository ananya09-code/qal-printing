import { useSyncExternalStore } from "react";
import { keepOnlyDesigns } from "./savedDesigns";

// One kind of shirt from the shop. Its name, price and photo always come from the
// shop, so the cart never shows an old price.
export type ShirtLine = {
  shirtId: string;
  color: string;
  size: string;
  quantity: number;
};

// The customer's own design. The rest of it is in lib/savedDesigns.ts.
export type DesignLine = { designId: string; quantity: number };

export type CartLine = ShirtLine | DesignLine;

export const isDesignLine = (line: CartLine): line is DesignLine =>
  "designId" in line;

export const maxQuantity = 20;

const storageKey = "qal-cart";
const emptyCart: CartLine[] = [];
const listeners = new Set<() => void>();

// Read from the browser's storage once, then kept here
let savedLines: CartLine[] | undefined;

// Storage can hold anything, or be turned off.
function readStorage(): CartLine[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    if (!Array.isArray(saved)) return emptyCart;
    return saved.filter(
      (line) =>
        (typeof line?.designId === "string" ||
          (typeof line?.shirtId === "string" &&
            typeof line.color === "string" &&
            typeof line.size === "string")) &&
        Number.isInteger(line.quantity) &&
        line.quantity >= 1 &&
        line.quantity <= maxQuantity,
    );
  } catch {
    return emptyCart;
  }
}

function getCart() {
  savedLines ??= readStorage();
  return savedLines;
}

function saveCart(lines: CartLine[]) {
  savedLines = lines;
  try {
    localStorage.setItem(storageKey, JSON.stringify(lines));
  } catch {
    // Without storage, the cart lasts until the page is closed.
  }
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  // Another tab changed the cart.
  const handleStorage = (event: StorageEvent) => {
    if (event.key !== storageKey && event.key !== null) return;
    savedLines = undefined;
    listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

// On a server there is no storage, so the cart starts empty there.
export const useCart = () =>
  useSyncExternalStore(subscribe, getCart, () => emptyCart);

// Every design is its own line. The same shirt from the shop is one line for
// each color and size.
export const lineKey = (line: CartLine) =>
  isDesignLine(line)
    ? line.designId
    : `${line.shirtId} ${line.color} ${line.size}`;

const isSameLine = (a: CartLine, b: CartLine) => lineKey(a) === lineKey(b);

export const countShirts = (lines: CartLine[]) =>
  lines.reduce((sum, line) => sum + line.quantity, 0);

// The same shirt in the same color and size only gets a higher quantity.
export function addToCart(added: ShirtLine) {
  const before = getCart().find((line) => isSameLine(line, added));
  if (!before) return saveCart([...getCart(), added]);
  changeQuantity(
    before,
    Math.min(before.quantity + added.quantity, maxQuantity),
  );
}

// Adds a design, or changes how many there are of one that is in the cart.
export function putDesignInCart(put: DesignLine) {
  const isInCart = getCart().some((line) => isSameLine(line, put));
  if (isInCart) changeQuantity(put, put.quantity);
  else saveCart([...getCart(), put]);
  deleteOldDesigns();
}

// Removes the pictures of designs that left the cart, except the one that can
// still come back. If that fails they only
// take up room, and the next time tries again.
function deleteOldDesigns() {
  const lines = removed ? [...getCart(), removed.line] : getCart();
  const ids = lines
    .filter(isDesignLine)
    .map((line) => line.designId);
  keepOnlyDesigns(ids).catch(console.error);
}

export const changeQuantity = (changed: CartLine, quantity: number) =>
  saveCart(
    getCart().map((line) =>
      isSameLine(line, changed) ? { ...line, quantity } : line,
    ),
  );

// Another size of the same shirt. If that one is in the cart too, they become
// one line.
export function changeSize(changed: ShirtLine, size: string) {
  const resized = { ...changed, size };
  const other = getCart().find((line) => isSameLine(line, resized));
  if (other) {
    saveCart(getCart().filter((line) => !isSameLine(line, changed)));
    return addToCart({ ...resized, quantity: changed.quantity });
  }
  saveCart(
    getCart().map((line) => (isSameLine(line, changed) ? resized : line)),
  );
}

// The line that was just removed, and where it was. It can come back for a few
// seconds.
type Removed = { line: CartLine; index: number };
const undoMs = 8000;
let removed: Removed | null = null;
let forgetTimer: ReturnType<typeof setTimeout> | undefined;

function setRemoved(next: Removed | null) {
  clearTimeout(forgetTimer);
  removed = next;
  if (next) forgetTimer = setTimeout(() => setRemoved(null), undoMs);
  for (const listener of listeners) listener();
  deleteOldDesigns();
}

export const useRemovedLine = () =>
  useSyncExternalStore(
    subscribe,
    () => removed?.line ?? null,
    () => null,
  );

export function removeFromCart(line: CartLine) {
  const index = getCart().findIndex((other) => isSameLine(other, line));
  saveCart(getCart().filter((other) => !isSameLine(other, line)));
  setRemoved({ line, index });
}

export function undoRemove() {
  if (!removed) return;
  const { line, index } = removed;
  const isBackAlready = getCart().some((other) => isSameLine(other, line));
  if (isBackAlready && !isDesignLine(line)) addToCart(line);
  else if (!isBackAlready) saveCart(getCart().toSpliced(index, 0, line));
  setRemoved(null);
}

export function emptyTheCart() {
  saveCart(emptyCart);
  setRemoved(null);
}
