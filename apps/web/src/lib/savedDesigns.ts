import { queryOptions } from "@tanstack/react-query";
import type { FileToSend } from "./orders";
import type { Placement } from "./placement";
import type { PrintArea } from "./printAreas";

// Pictures are too big for the cart's own storage, so designs in the cart are
// kept in IndexedDB, in this browser only. Nothing is sent before the order.
export type Words = { text: string; font: string; color: string };

export type SavedPrint = {
  // The customer's own file, never changed
  file: File;
  // How its background was removed, or null
  cutOut: { where: "around" | "everywhere"; strength: number } | null;
  placement: Placement;
  // Set when the picture is made of words, so they can be changed later
  words?: Words;
};

type Area = Pick<PrintArea, "widthCm" | "heightCm">;

export type SavedDesign = {
  id: string;
  color: "black" | "white";
  size: string;
  // The last picture of each side is on top.
  prints: Record<"front" | "back", SavedPrint[]>;
  // The print areas the customer saw, for the sides with pictures
  areas: { front?: Area; back?: Area };
  // The finished shirt, front and back
  preview: FileToSend;
};

// What is on the create page right now. Saved after every change, so nothing is
// lost when the page is closed.
export type SavedDraft = Pick<SavedDesign, "color" | "size" | "prints">;

// What an order looked like. My orders shows it, only in this browser.
export type OrderPreview = Pick<SavedDesign, "color" | "size"> & {
  quantity: number;
  file: Blob;
};

const storeName = "designs";

// Drafts and order pictures are in the same store as the designs in the cart.
const draftKey = (designId = "new") => `draft:${designId}`;
const orderKey = (orderId: string) => `order:${orderId}`;

const finish = <Result>(request: IDBRequest<Result>) =>
  new Promise<Result>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

async function openStore(mode: IDBTransactionMode) {
  const request = indexedDB.open("qal", 1);
  request.onupgradeneeded = () =>
    request.result.createObjectStore(storeName, { keyPath: "id" });
  const database = await finish(request);
  const transaction = database.transaction(storeName, mode);
  transaction.oncomplete = () => database.close();
  transaction.onabort = () => database.close();

  const isSaved = new Promise<void>((resolve, reject) => {
    transaction.addEventListener("complete", () => resolve());
    transaction.addEventListener("abort", () => reject(transaction.error));
  });
  return { store: transaction.objectStore(storeName), isSaved };
}

export async function saveDesign(design: SavedDesign) {
  try {
    const { store, isSaved } = await openStore("readwrite");
    store.put(design);
    await isSaved;
  } catch (error) {
    console.error(error);
    throw new Error(
      "This browser has no room to keep your design. Try smaller pictures.",
    );
  }
}

// Deletes every design that is not in this list, and the drafts of them.
export async function keepOnlyDesigns(ids: string[]) {
  const kept = [draftKey(), ...ids, ...ids.map(draftKey)];
  const { store, isSaved } = await openStore("readwrite");
  for (const key of await finish(store.getAllKeys())) {
    const name = String(key);
    if (!name.startsWith("order:") && !kept.includes(name)) store.delete(key);
  }
  await isSaved;
}

// Without a design from the cart, it is the draft of a new one.
export async function readDraft(designId?: string): Promise<SavedDraft | null> {
  try {
    const { store } = await openStore("readonly");
    return (await finish(store.get(draftKey(designId))))?.draft ?? null;
  } catch {
    return null;
  }
}

export async function saveDraft(draft: SavedDraft, designId?: string) {
  const { store, isSaved } = await openStore("readwrite");
  store.put({ id: draftKey(designId), draft });
  await isSaved;
}

export async function deleteDraft(designId?: string) {
  const { store, isSaved } = await openStore("readwrite");
  store.delete(draftKey(designId));
  await isSaved;
}

export async function saveOrderPreviews(
  orderId: string,
  previews: OrderPreview[],
) {
  const { store, isSaved } = await openStore("readwrite");
  store.put({ id: orderKey(orderId), previews });
  await isSaved;
}

export async function deleteOrderPreviews() {
  const { store, isSaved } = await openStore("readwrite");
  for (const key of await finish(store.getAllKeys())) {
    if (String(key).startsWith("order:")) store.delete(key);
  }
  await isSaved;
}

// Empty if the order was sent from another phone or computer.
export const orderPreviewsQuery = (orderId: string) =>
  queryOptions({
    queryKey: ["order-previews", orderId],
    queryFn: async (): Promise<OrderPreview[]> => {
      const { store } = await openStore("readonly");
      return (await finish(store.get(orderKey(orderId))))?.previews ?? [];
    },
    networkMode: "always",
    retry: false,
  });

// Null if this browser no longer has it.
export const savedDesignQuery = (id: string) =>
  queryOptions({
    queryKey: ["design", id],
    queryFn: async (): Promise<SavedDesign | null> => {
      const { store } = await openStore("readonly");
      return (await finish(store.get(id))) ?? null;
    },
    // It works without internet.
    networkMode: "always",
    retry: false,
  });
