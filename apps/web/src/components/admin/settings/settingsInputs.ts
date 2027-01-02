import type { ShopSettings } from "../../../lib/adminShop";
import { allSizes } from "../../../lib/adminShirts";
import type { Shop } from "../../../lib/shop";

const textNames = [
  "phone",
  "openingHours",
  "telegramUrl",
  "instagramUrl",
  "tiktokUrl",
  "modelNote",
  "exchangeRule",
  "badPrintRule",
  "refundRule",
  "openingHoursAm",
  "modelNoteAm",
  "exchangeRuleAm",
  "badPrintRuleAm",
  "refundRuleAm",
] as const;

// What is in the boxes. Empty text means the owner has not filled it in.
export type SettingsInputs = Record<(typeof textNames)[number], string> & {
  readyDays: string;
  sizes: Record<string, { chest: string; length: string }>;
};

export function toInputs(shop: Shop): SettingsInputs {
  const texts = Object.fromEntries(
    textNames.map((name) => [name, shop[name] ?? ""]),
  ) as Record<(typeof textNames)[number], string>;
  const sizes = allSizes.map((size) => {
    const measures = shop.sizeChart[size];
    return [
      size,
      {
        chest: String(measures?.chestCm ?? ""),
        length: String(measures?.lengthCm ?? ""),
      },
    ];
  });
  return {
    ...texts,
    readyDays: String(shop.readyDays ?? ""),
    sizes: Object.fromEntries(sizes),
  };
}

// The API checks the links and numbers, and makes empty text null.
export function fromInputs(
  { readyDays, sizes, ...texts }: SettingsInputs,
  stepPhotos: ShopSettings["stepPhotos"],
): ShopSettings {
  const measured = Object.entries(sizes).filter(
    ([, { chest, length }]) => chest || length,
  );
  return {
    ...texts,
    telegramUrl: texts.telegramUrl || null,
    instagramUrl: texts.instagramUrl || null,
    tiktokUrl: texts.tiktokUrl || null,
    readyDays: readyDays ? Number(readyDays) : null,
    sizeChart: Object.fromEntries(
      measured.map(([size, { chest, length }]) => [
        size,
        { chestCm: Number(chest), lengthCm: Number(length) },
      ]),
    ),
    stepPhotos,
  };
}
