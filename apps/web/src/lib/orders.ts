import type { InferRequestType } from "hono/client";
import { api } from "./api";

const ordersApi = api.api.orders;

type Order = InferRequestType<typeof ordersApi.$post>["json"];
type CartOrder = InferRequestType<typeof ordersApi.cart.$post>["json"];
type SentPrint = Order["prints"][number];

export type CustomerDetails = {
  customerName: string;
  phone: string;
  subCity: string;
  landmark: string;
  note: string;
};

export type FileToSend = { file: Blob; widthPx: number; heightPx: number };

export type ShirtToOrder = Order["shirt"] & {
  preview: FileToSend;
  prints: (Omit<SentPrint, "picture" | "original"> & {
    picture: FileToSend;
    original: FileToSend | null;
  })[];
};

// Sends one file straight to storage, at full quality.
async function sendPicture({ file, widthPx, heightPx }: FileToSend) {
  const res = await ordersApi.pictures.$post({
    json: { fileType: file.type, sizeBytes: file.size },
  });
  if (!res.ok) throw new Error((await res.json()).error);

  const { fileKey, uploadUrl } = await res.json();
  const upload = await fetch(uploadUrl, {
    method: "PUT",
    headers: { "Content-Type": file.type },
    body: file,
  }).catch(() => null);
  if (!upload?.ok) {
    throw new Error(
      "Your picture could not be sent. Check your internet and try again.",
    );
  }
  return { fileKey, widthPx, heightPx };
}

// Sends the pictures first, then the order. Returns the order's id.
export async function sendOrder(
  customer: CustomerDetails,
  { preview, prints, ...shirt }: ShirtToOrder,
) {
  // A picture that is used twice is only sent once.
  const sent = new Map<Blob, ReturnType<typeof sendPicture>>();
  const sendOnce = (picture: FileToSend) => {
    const sending = sent.get(picture.file) ?? sendPicture(picture);
    sent.set(picture.file, sending);
    return sending;
  };

  const [sentPreview, ...sentPrints] = await Promise.all([
    sendPicture(preview),
    ...prints.map(async ({ picture, original, ...print }) => ({
      ...print,
      picture: await sendOnce(picture),
      original: original && (await sendOnce(original)),
    })),
  ]);
  const res = await ordersApi.$post({
    json: { customer, shirt, preview: sentPreview, prints: sentPrints },
  });
  if (!res.ok) throw new Error((await res.json()).error);
  return (await res.json()).id;
}

// Orders ready-made shirts. The API works out the total itself, and refuses the
// order if the customer saw another one. Returns the order's id.
export async function sendCart(order: CartOrder) {
  const res = await ordersApi.cart.$post({ json: order });
  if (!res.ok) throw new Error((await res.json()).error);
  return (await res.json()).id;
}

// 1001 becomes "QAL-1001".
export const formatOrderNumber = (orderNumber: number) => `QAL-${orderNumber}`;
