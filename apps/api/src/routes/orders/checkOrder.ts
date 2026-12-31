import { validator } from "hono/validator";
import { allColors, allSizes } from "../admin/checkShirt.ts";

// A picture the browser has already put in storage
export type SentPicture = {
  fileKey: string;
  widthPx: number;
  heightPx: number;
};

export type SentPrint = {
  side: "front" | "back";
  picture: SentPicture;
  centerXPercent: number;
  centerYPercent: number;
  widthPercent: number;
  rotationDegrees: number;
  // The print area the customer saw, in cm
  areaWidthCm: number;
  areaHeightCm: number;
};

const maxQuantity = 20;
const maxSidePx = 50_000;
const uploadedFile = /^customer-pictures\/[0-9a-f-]{36}$/;

const readText = (value: unknown, maxLength: number) =>
  String(value ?? "")
    .trim()
    .slice(0, maxLength);

const isBetween = (value: number, min: number, max: number) =>
  value >= min && value <= max;

// "0911 22 33 44", "+251911223344" and "911223344" all become +251911223344.
function readPhone(value: unknown) {
  const digits = String(value ?? "").replace(/[\s().-]/g, "");
  const match = /^(?:\+?251|0)?([79]\d{8})$/.exec(digits);
  return match ? `+251${match[1]}` : null;
}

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
function readPrint(side: SentPrint["side"], sent: any): SentPrint | null {
  const picture = readPicture(sent?.picture);
  const print = {
    centerXPercent: Number(sent?.centerXPercent),
    centerYPercent: Number(sent?.centerYPercent),
    widthPercent: Number(sent?.widthPercent),
    rotationDegrees: Number(sent?.rotationDegrees),
    areaWidthCm: Number(sent?.areaWidthCm),
    areaHeightCm: Number(sent?.areaHeightCm),
  };
  const isValid =
    isBetween(print.centerXPercent, 0, 100) &&
    isBetween(print.centerYPercent, 0, 100) &&
    isBetween(print.widthPercent, 1, 100) &&
    isBetween(print.rotationDegrees, -180, 180);
  return picture && isValid ? { side, picture, ...print } : null;
}

export const checkOrder = validator("json", (body, c) => {
  const sentCustomer = body?.customer ?? {};
  const sentShirt = body?.shirt ?? {};
  const phone = readPhone(sentCustomer.phone);
  const customer = {
    customerName: readText(sentCustomer.customerName, 100),
    subCity: readText(sentCustomer.subCity, 60),
    landmark: readText(sentCustomer.landmark, 200),
    note: readText(sentCustomer.note, 1000) || null,
  };
  const shirt = {
    color: String(sentShirt.color),
    size: String(sentShirt.size),
    quantity: Number(sentShirt.quantity),
  };

  if (!customer.customerName) {
    return c.json({ error: "Enter your name." }, 400);
  }
  if (!phone) {
    const error = "Use an Ethiopian mobile number: 09 or 07, then 8 digits.";
    return c.json({ error }, 400);
  }
  if (!customer.subCity || !customer.landmark) {
    return c.json({ error: "Enter your sub-city and a landmark." }, 400);
  }
  if (!allColors.includes(shirt.color) || !allSizes.includes(shirt.size)) {
    return c.json({ error: "Pick a color and a size." }, 400);
  }
  if (
    !Number.isInteger(shirt.quantity) ||
    !isBetween(shirt.quantity, 1, maxQuantity)
  ) {
    return c.json({ error: `Order 1 to ${maxQuantity} shirts.` }, 400);
  }

  // One picture on each side, at most
  const sent = Array.isArray(body?.prints) ? body.prints : [];
  const prints = (["front", "back"] as const)
    .filter((side) => sent.some((print: SentPrint) => print?.side === side))
    .map((side) =>
      readPrint(
        side,
        sent.find((print: SentPrint) => print?.side === side),
      ),
    )
    .filter((print) => print !== null);
  const preview = readPicture(body?.preview);
  if (!preview || prints.length === 0 || prints.length !== sent.length) {
    return c.json({ error: "Put a picture on the shirt first." }, 400);
  }

  return { customer: { ...customer, phone }, shirt, preview, prints };
});
