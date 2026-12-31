import { queryOptions } from "@tanstack/react-query";
import type { FileToSend } from "./orders";
import type { Placement } from "./placement";
import type { PrintArea } from "./printAreas";

// Pictures are too big for the cart's own storage, so designs in the cart are
// kept in IndexedDB, in this browser only. Nothing is sent before the order.
export type SavedPrint = {
  // The customer's own file, never changed
  file: File;
  // How its background was removed, or null
  cutOut: { where: "around" | "everywhere"; strength: number } | null;
  placement: Placement;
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

// The API decides what is charged, in routes/orders/saveDesigns.ts, and refuses
// another total. Keep them equal.
export const designPriceEtb = 1200;

const storeName = "designs";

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

// Deletes every design that is not in this list.
export async function keepOnlyDesigns(ids: string[]) {
  const { store, isSaved } = await openStore("readwrite");
  for (const key of await finish(store.getAllKeys())) {
    if (!ids.includes(String(key))) store.delete(key);
  }
  await isSaved;
}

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
