import type { InferRequestType } from "hono/client";
import { api, NoAnswerError } from "./api";
import { useT } from "./language";
import { makeContentsCode, readOrderTry, saveOrderTry } from "./orderTry";
import { rememberPayLink } from "./payLinks";
import { uploadFile } from "./uploadFile";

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

// How far the pictures of an order are. The part is from 0 to 1, for all of them
// together.
export type SendProgress = {
  picture: number;
  pictureCount: number;
  part: number;
};

// Adds up how much of every picture has been sent. They go at the same time.
function countProgress(
  pictureCount: number,
  onProgress: (progress: SendProgress) => void,
) {
  const parts: number[] = [];
  const report = () =>
    onProgress({
      picture: Math.min(
        parts.filter((part) => part === 1).length + 1,
        pictureCount,
      ),
      pictureCount,
      part: Math.min(
        parts.reduce((sum, part) => sum + part, 0) / pictureCount,
        1,
      ),
    });

  return () => {
    const index = parts.push(0) - 1;
    report();
    return (part: number) => {
      parts[index] = part;
      report();
    };
  };
}

type StartPicture = ReturnType<typeof countProgress>;

// Sends one file straight to storage, at full quality.
async function sendPicture(picture: FileToSend, startPicture: StartPicture) {
  const { file, widthPx, heightPx } = picture;
  const onProgress = startPicture();
  const res = await ordersApi.pictures.$post({
    json: { fileType: file.type, sizeBytes: file.size },
  });
  if (!res.ok) throw new Error((await res.json()).error);

  const { fileKey, uploadUrl } = await res.json();
  if (!(await uploadFile(uploadUrl, file, onProgress))) {
    throw new Error(
      "Your picture could not be sent. Check your internet and try again.",
    );
  }
  onProgress(1);
  return { fileKey, widthPx, heightPx };
}

// Sends all the pictures of one design.
async function sendDesign(
  { preview, prints, ...shirt }: DesignToSend,
  startPicture: StartPicture,
) {
  // A picture that is used twice is only sent once.
  const sent = new Map<Blob, ReturnType<typeof sendPicture>>();
  const sendOnce = (picture: FileToSend) => {
    const sending =
      sent.get(picture.file) ?? sendPicture(picture, startPicture);
    sent.set(picture.file, sending);
    return sending;
  };

  const [sentPreview, ...sentPrints] = await Promise.all([
    sendPicture(preview, startPicture),
    ...prints.map(async ({ picture, original, ...print }) => ({
      ...print,
      picture: await sendOnce(picture),
      original: original && (await sendOnce(original)),
    })),
  ]);
  return { ...shirt, preview: sentPreview, prints: sentPrints };
}

type CartToSend = Omit<CartOrder, "designs" | "id"> & {
  // Each one is made just before it is sent, because the files can be large.
  designs: (() => Promise<DesignToSend>)[];
  pictureCount: number;
  // Who orders what. The same every time the customer sends the same order.
  contents: unknown;
  onProgress: (progress: SendProgress) => void;
};

// The number of an order the shop has, or null
async function findOrderNumber(id: string) {
  const res = await ordersApi[":id{[0-9a-f-]{36}}"].payment.$get({
    param: { id },
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Something went wrong");
  return (await res.json()).orderNumber;
}

// The order that did not get an answer last time, if the shop has it after all
async function findLostOrder(contents: string) {
  const last = readOrderTry();
  if (!last) return null;
  const orderNumber = await findOrderNumber(last.id);
  if (orderNumber === null) return null;

  rememberPayLink(orderNumber, last.id);
  saveOrderTry(null);
  if (last.contents === contents) return last.id;
  // They changed the cart since. Only they know if they want both.
  throw new Error(
    "Your last order did arrive. It is in My orders. Send this one only if you want it too.",
  );
}

// Sends the pictures first, then the order. The API works out the total itself,
// and refuses the order if the customer saw another one. Returns the order's id.
export async function sendCart(cart: CartToSend) {
  const { designs, pictureCount, contents, onProgress, ...order } = cart;
  const code = await makeContentsCode(contents);
  const lostId = await findLostOrder(code);
  if (lostId) return lostId;

  const startPicture = countProgress(pictureCount, onProgress);
  const sentDesigns = [];
  for (const makeDesign of designs) {
    sentDesigns.push(await sendDesign(await makeDesign(), startPicture));
  }

  // The last try may still be on its way, so the same order keeps its id.
  const last = readOrderTry();
  const id = last?.contents === code ? last.id : crypto.randomUUID();
  saveOrderTry({ id, contents: code });
  const res = await ordersApi.cart
    .$post({ json: { ...order, id, designs: sentDesigns } })
    .catch((error) => {
      if (!(error instanceof NoAnswerError)) throw error;
      throw new Error(
        "The internet stopped while we sent your order. Press the button again. You will not order twice.",
      );
    });
  if (!res.ok) {
    // The shop said no, so there is no order with this id.
    if (res.status < 500) saveOrderTry(null);
    throw new Error((await res.json()).error);
  }
  const { orderNumber } = await res.json();
  saveOrderTry(null);
  // Before the payment page opens, in case the customer leaves right away
  rememberPayLink(orderNumber, id);
  return id;
}

// 1001 becomes "QAL-1001", or "ቃል-1001" in Amharic.
export function useFormatOrderNumber() {
  const t = useT();
  return (orderNumber: number) => t("QAL-{number}", { number: orderNumber });
}
