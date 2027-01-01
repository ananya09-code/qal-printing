// The order this browser sent without hearing back. The shop may have it
// already, so the next try uses the same id and can't become a second order.
type OrderTry = { id: string; contents: string };

const storageKey = "qal-order-try";
let lastTry: OrderTry | null = null;

export function readOrderTry(): OrderTry | null {
  if (lastTry) return lastTry;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? "null");
    if (typeof saved?.id !== "string") return null;
    return { id: saved.id, contents: String(saved.contents) };
  } catch {
    return null;
  }
}

export function saveOrderTry(next: OrderTry | null) {
  lastTry = next;
  try {
    if (next) localStorage.setItem(storageKey, JSON.stringify(next));
    else localStorage.removeItem(storageKey);
  } catch {
    // Without storage, it is remembered until the page is closed.
  }
}

// A short code for what is in an order. The same order always gives the same
// code, and nobody can read the order from it.
export async function makeContentsCode(order: unknown) {
  const text = new TextEncoder().encode(JSON.stringify(order));
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", text));
  return Array.from(hash, (byte) => byte.toString(16).padStart(2, "0")).join(
    "",
  );
}
