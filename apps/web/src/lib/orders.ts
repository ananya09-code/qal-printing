import type { InferRequestType } from "hono/client";
import { api } from "./api";
import { rememberPayLink } from "./payLinks";

const ordersApi = api.api.orders;

type CartOrder = InferRequestType<typeof ordersApi.cart.$post>["json"];
type SentDesign = CartOrder["designs"][number];
type SentPrint = SentDesign["prints"][number];

export type FileToSend = { file: Blob; widthPx: number; heightPx: number };

export type DesignToSend = Omit<SentDesign, "preview" | "prints"> & {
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

// Sends all the pictures of one design.
async function sendDesign({ preview, prints, ...shirt }: DesignToSend) {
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
  return { ...shirt, preview: sentPreview, prints: sentPrints };
}

type CartToSend = Omit<CartOrder, "designs"> & {
  // Each one is made just before it is sent, because the files can be large.
  designs: (() => Promise<DesignToSend>)[];
};

// Sends the pictures first, then the order. The API works out the total itself,
// and refuses the order if the customer saw another one. Returns the order's id.
export async function sendCart({ designs, ...order }: CartToSend) {
  const sentDesigns = [];
  for (const makeDesign of designs) {
    sentDesigns.push(await sendDesign(await makeDesign()));
  }
  const res = await ordersApi.cart.$post({
    json: { ...order, designs: sentDesigns },
  });
  if (!res.ok) throw new Error((await res.json()).error);
  const { id, orderNumber } = await res.json();
  // Before the payment page opens, in case the customer leaves right away
  rememberPayLink(orderNumber, id);
  return id;
}

// 1001 becomes "QAL-1001".
export const formatOrderNumber = (orderNumber: number) => `QAL-${orderNumber}`;
