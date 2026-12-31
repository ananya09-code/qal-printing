import { useSyncExternalStore } from "react";

// One kind of shirt in the cart. Its name, price and photo always come from the
// shop, so the cart never shows an old price.
export type CartLine = {
  shirtId: string;
  color: string;
  size: string;
  quantity: number;
};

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
        typeof line?.shirtId === "string" &&
        typeof line.color === "string" &&
        typeof line.size === "string" &&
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

export const isSameLine = (a: CartLine, b: CartLine) =>
  a.shirtId === b.shirtId && a.color === b.color && a.size === b.size;

export const countShirts = (lines: CartLine[]) =>
  lines.reduce((sum, line) => sum + line.quantity, 0);

// The same shirt in the same color and size only gets a higher quantity.
export function addToCart(added: CartLine) {
  const before = getCart().find((line) => isSameLine(line, added));
  if (!before) return saveCart([...getCart(), added]);
  changeQuantity(
    before,
    Math.min(before.quantity + added.quantity, maxQuantity),
  );
}

export const changeQuantity = (changed: CartLine, quantity: number) =>
  saveCart(
    getCart().map((line) =>
      isSameLine(line, changed) ? { ...line, quantity } : line,
    ),
  );

export const removeFromCart = (removed: CartLine) =>
  saveCart(getCart().filter((line) => !isSameLine(line, removed)));

export const emptyTheCart = () => saveCart(emptyCart);
