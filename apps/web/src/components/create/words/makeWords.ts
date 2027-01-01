import type { Words } from "../../../lib/savedDesigns";
import { type Picture, readPicture } from "../readPicture";

// The first font of each has Latin letters, and the second has Amharic ones.
export const wordFonts: Record<string, { weight: number; family: string }> = {
  Bold: { weight: 900, family: '"Archivo", "Noto Sans Ethiopic"' },
  Classic: { weight: 800, family: '"Noto Serif", "Noto Serif Ethiopic"' },
  Marker: { weight: 400, family: '"Sedgwick Ave Display", "Noto Sans Ethiopic"' },
  Bubble: { weight: 400, family: '"Modak", "Noto Sans Ethiopic"' },
  Drip: { weight: 400, family: '"Rubik Wet Paint", "Noto Sans Ethiopic"' },
  Spray: { weight: 400, family: '"Rubik Spray Paint", "Noto Sans Ethiopic"' },
};

export const wordColors: Record<string, string> = {
  White: "#f5f3ee",
  Black: "#0b0c0e",
  Gold: "#d4b26a",
  Red: "#d7263d",
  Orange: "#f2762e",
  Green: "#1f8a4c",
  Blue: "#2459d6",
  Pink: "#f07aa8",
};

export const maxWordLetters = 120;

// Sharp up to about 40 cm. Phones can't draw on a much larger canvas.
const longestSidePx = 3000;
const testPx = 200;
const lineHeight = 1.05;

// Draws the words on a see-through picture, as if the customer had uploaded it.
// So they can be moved, sized and printed like every other picture.
export async function makeWords(words: Words): Promise<Picture> {
  const { text, color } = words;
  const { weight, family } = wordFonts[words.font] ?? wordFonts.Bold!;
  const lines = text.trim().split("\n");
  const font = (px: number) => `${weight} ${px}px ${family}, sans-serif`;
  // Without internet, the phone's own letters are used.
  await document.fonts.load(font(testPx), text).catch(() => []);

  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) throw new Error("This browser can't make words.");

  context.font = font(testPx);
  const sizes = lines.map((line) => context.measureText(line));
  const left = Math.max(...sizes.map((size) => size.actualBoundingBoxLeft));
  const right = Math.max(...sizes.map((size) => size.actualBoundingBoxRight));
  const top = sizes[0]!.actualBoundingBoxAscent;
  const bottom = sizes.at(-1)!.actualBoundingBoxDescent;

  // Every line is centered, so the widest half counts on both sides.
  context.textAlign = "center";
  const halves = lines.map((line) => context.measureText(line));
  const half = Math.max(
    ...halves.map((size) =>
      Math.max(size.actualBoundingBoxLeft, size.actualBoundingBoxRight),
    ),
  );
  const width = lines.length === 1 ? left + right : half * 2;
  const height = top + bottom + (lines.length - 1) * testPx * lineHeight;
  if (!(width > 0 && height > 0)) throw new Error("Type a word first.");

  const scale = longestSidePx / Math.max(width, height);
  const margin = 8;
  canvas.width = Math.ceil(width * scale) + margin * 2;
  canvas.height = Math.ceil(height * scale) + margin * 2;
  // Changing the size of a canvas resets it.
  context.font = font(testPx * scale);
  context.fillStyle = color;
  context.textAlign = lines.length === 1 ? "left" : "center";
  for (const [index, line] of lines.entries()) {
    const x = (lines.length === 1 ? left : half) * scale + margin;
    const y = (top + index * testPx * lineHeight) * scale + margin;
    context.fillText(line, x, y);
  }

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/png"),
  );
  if (!blob) throw new Error("This browser can't make words.");
  return readPicture(new File([blob], "words.png", { type: "image/png" }));
}
