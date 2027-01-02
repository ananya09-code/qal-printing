import { useSyncExternalStore } from "react";

// Which order number belongs to which payment page, for the orders this browser
// sent. Anyone with the link can open the payment page. My orders uses it for the
// pictures of own designs, and for "Pay now" on orders from before accounts.
type PayLinks = Record<string, string>;

const storageKey = "qal-pay-links";
const mostLinks = 30;
const noLinks: PayLinks = {};
const listeners = new Set<() => void>();
let savedLinks: PayLinks | undefined;

function getPayLinks(): PayLinks {
  if (savedLinks) return savedLinks;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? "{}");
    savedLinks = saved && typeof saved === "object" ? saved : noLinks;
  } catch {
    savedLinks = noLinks;
  }
  return savedLinks ?? noLinks;
}

function savePayLinks(links: PayLinks) {
  savedLinks = links;
  try {
    localStorage.setItem(storageKey, JSON.stringify(links));
  } catch {
    // Without storage, they last until the page is closed.
  }
  for (const listener of listeners) listener();
}

export function rememberPayLink(orderNumber: number, orderId: string) {
  const links = getPayLinks();
  if (links[orderNumber] === orderId) return;
  const all: PayLinks = { ...links, [orderNumber]: orderId };
  const newest = Object.entries(all);
  savePayLinks(Object.fromEntries(newest.slice(-mostLinks)));
}

export const forgetPayLinks = () => savePayLinks(noLinks);

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const usePayLinks = () =>
  useSyncExternalStore(subscribe, getPayLinks, () => noLinks);
