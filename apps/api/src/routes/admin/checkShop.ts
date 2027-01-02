import { validator } from "hono/validator";
import {
  type HowItWorksStep,
  howItWorksSteps,
  type ShirtMeasures,
} from "../../db/schema.ts";
import { subCities } from "../../subCities.ts";
import { phoneProblem, readPhone, readText } from "../account/readDetails.ts";
import { allSizes, isPriceValid } from "./checkShirt.ts";

const uuid = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const mostDays = 60;

const readRule = (value: unknown) => readText(value, 600) || null;

// Answers the link, null if the box is empty, or undefined if it is wrong.
function readLink(value: unknown) {
  const text = readText(value, 200);
  if (!text) return null;
  try {
    const link = new URL(/^https?:\/\//.test(text) ? text : `https://${text}`);
    return link.hostname.includes(".") ? link.href : undefined;
  } catch {
    return undefined;
  }
}

// Answers undefined if a number is wrong, or only one of the two is filled in.
function readSizeChart(sent: any) {
  const chart: Partial<Record<string, ShirtMeasures>> = {};
  for (const size of allSizes) {
    const { chestCm, lengthCm } = sent?.[size] ?? {};
    if (!chestCm && !lengthCm) continue;
    const measures = { chestCm: Number(chestCm), lengthCm: Number(lengthCm) };
    const isValid = Object.values(measures).every((cm) => cm >= 20 && cm <= 200);
    if (!isValid) return undefined;
    chart[size] = measures;
  }
  return chart;
}

export const checkShopSettings = validator("json", (body, c) => {
  const phoneText = readText(body?.phone, 30);
  // A shop can also have a number of an office, which is not a mobile number.
  const phone = phoneText
    ? (readPhone(phoneText)?.replace(
        /^\+251(\d{3})(\d{2})(\d{2})(\d{2})$/,
        "0$1 $2 $3 $4",
      ) ?? (/^0?11[\d ]{7,9}$/.test(phoneText) ? phoneText : undefined))
    : null;
  if (phone === undefined) return c.json({ error: phoneProblem }, 400);

  const telegramUrl = readLink(body?.telegramUrl);
  const instagramUrl = readLink(body?.instagramUrl);
  const tiktokUrl = readLink(body?.tiktokUrl);
  if (
    telegramUrl === undefined ||
    instagramUrl === undefined ||
    tiktokUrl === undefined
  ) {
    const error = "A link is not right. Copy it again, like t.me/yourshop.";
    return c.json({ error }, 400);
  }

  const readyDays = body?.readyDays ? Number(body.readyDays) : null;
  if (
    readyDays !== null &&
    !(Number.isInteger(readyDays) && readyDays >= 1 && readyDays <= mostDays)
  ) {
    return c.json({ error: `Enter 1 to ${mostDays} days.` }, 400);
  }

  const sizeChart = readSizeChart(body?.sizeChart);
  if (!sizeChart) {
    const error =
      "For each shirt size, enter the chest and the length in cm, or leave both empty.";
    return c.json({ error }, 400);
  }

  const stepPhotos: Partial<Record<HowItWorksStep, string>> = {};
  for (const step of howItWorksSteps) {
    const photoId = String(body?.stepPhotos?.[step] ?? "");
    if (uuid.test(photoId)) stepPhotos[step] = photoId;
  }

  return {
    phone,
    openingHours: readText(body?.openingHours, 100) || null,
    telegramUrl,
    instagramUrl,
    tiktokUrl,
    readyDays,
    modelNote: readText(body?.modelNote, 200) || null,
    exchangeRule: readRule(body?.exchangeRule),
    badPrintRule: readRule(body?.badPrintRule),
    refundRule: readRule(body?.refundRule),
    openingHoursAm: readText(body?.openingHoursAm, 100) || null,
    modelNoteAm: readText(body?.modelNoteAm, 200) || null,
    exchangeRuleAm: readRule(body?.exchangeRuleAm),
    badPrintRuleAm: readRule(body?.badPrintRuleAm),
    refundRuleAm: readRule(body?.refundRuleAm),
    sizeChart,
    stepPhotos,
  };
});

// A sub-city that is left out has no price.
export const checkDeliveryPrices = validator("json", (body, c) => {
  const sent: any[] = Array.isArray(body) ? body : [];
  const prices = [];
  for (const subCity of subCities) {
    const row = sent.find((price) => price?.subCity === subCity);
    if (!row) continue;
    const priceEtb = Number(row.priceEtb ?? NaN);
    if (priceEtb !== 0 && !isPriceValid(priceEtb)) {
      const error = `${subCity}: enter whole birr, 0 for free, or leave it empty.`;
      return c.json({ error }, 400);
    }
    prices.push({ subCity, priceEtb });
  }
  return prices;
});
