import { checkShirtChoice } from "./checkShirtChoice.ts";

// A picture the browser has already put in storage
export type SentPicture = {
  fileKey: string;
  widthPx: number;
  heightPx: number;
};

export type SentPrint = {
  side: "front" | "back";
  // 0 is at the bottom. Each picture on a side has its own.
  layer: number;
  // The file to print
  picture: SentPicture;
  // The customer's own file, if they removed its background
  original: SentPicture | null;
  centerXPercent: number;
  centerYPercent: number;
  widthPercent: number;
  rotationDegrees: number;
  // The print area the customer saw, in cm
  areaWidthCm: number;
  areaHeightCm: number;
};

// A shirt with the customer's own pictures
export type SentDesign = {
  color: string;
  size: string;
  quantity: number;
  // The finished shirt, as the customer saw it
  preview: SentPicture;
  prints: SentPrint[];
};

const maxPicturesOnSide = 5;
const maxSidePx = 50_000;
const uploadedFile = /^customer-pictures\/[0-9a-f-]{36}$/;

const isBetween = (value: number, min: number, max: number) =>
  value >= min && value <= max;

// The body can be anything until it is checked.
function readPicture(sent: any): SentPicture | null {
  const picture = {
    fileKey: String(sent?.fileKey),
    widthPx: Number(sent?.widthPx),
    heightPx: Number(sent?.heightPx),
  };
  const isSizeValid = [picture.widthPx, picture.heightPx].every(
    (px) => Number.isInteger(px) && isBetween(px, 1, maxSidePx),
  );
  return uploadedFile.test(picture.fileKey) && isSizeValid ? picture : null;
}

// The body can be anything until it is checked.
function readPrint(sent: any): SentPrint | null {
  const side = sent?.side;
  if (side !== "front" && side !== "back") return null;
  const picture = readPicture(sent?.picture);
  const original = sent?.original ? readPicture(sent.original) : null;
  const print = {
    layer: Number(sent?.layer),
    centerXPercent: Number(sent?.centerXPercent),
    centerYPercent: Number(sent?.centerYPercent),
    widthPercent: Number(sent?.widthPercent),
    rotationDegrees: Number(sent?.rotationDegrees),
    areaWidthCm: Number(sent?.areaWidthCm),
    areaHeightCm: Number(sent?.areaHeightCm),
  };
  const isValid =
    (original !== null || !sent?.original) &&
    Number.isInteger(print.layer) &&
    isBetween(print.layer, 0, maxPicturesOnSide - 1) &&
    isBetween(print.centerXPercent, 0, 100) &&
    isBetween(print.centerYPercent, 0, 100) &&
    isBetween(print.widthPercent, 1, 100) &&
    isBetween(print.rotationDegrees, -180, 180);
  return picture && isValid ? { side, picture, original, ...print } : null;
}

// Answers null if any of them is wrong, or two are on the same layer.
function readPrints(sent: any): SentPrint[] | null {
  if (!Array.isArray(sent)) return null;
  const prints = sent.map(readPrint).filter((print) => print !== null);
  const places = new Set(prints.map(({ side, layer }) => `${side} ${layer}`));
  return places.size === sent.length ? prints : null;
}

// Checks a shirt with the customer's own pictures. The body can be anything
// until then. Answers the design, or what is wrong in words for the customer.
export function checkDesign(sent: any) {
  const picked = checkShirtChoice(sent);
  if ("error" in picked) return { error: picked.error };

  const prints = readPrints(sent?.prints);
  const preview = readPicture(sent?.preview);
  if (!preview || !prints || prints.length === 0) {
    return { error: "Put a picture on the shirt first." };
  }
  return { design: { ...picked.choice, preview, prints } };
}
