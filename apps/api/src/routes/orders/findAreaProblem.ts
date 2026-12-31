import { eq } from "drizzle-orm";
import { db } from "../../db/client.ts";
import { printAreas } from "../../db/schema.ts";
import type { SentPrint } from "./checkDesign.ts";

// Browsers round differently, so a print may be over by this much.
const allowedCm = 0.1;

// The size of the box around the turned picture, in cm
function measurePrint(print: SentPrint) {
  const { picture, areaWidthCm, widthPercent, rotationDegrees } = print;
  const width = (areaWidthCm * widthPercent) / 100;
  const height = (width * picture.heightPx) / picture.widthPx;
  const angle = (rotationDegrees * Math.PI) / 180;
  const cos = Math.abs(Math.cos(angle));
  const sin = Math.abs(Math.sin(angle));
  return {
    width: width * cos + height * sin,
    height: width * sin + height * cos,
  };
}

const isInside = (
  centerPercent: number,
  length: number,
  areaLength: number,
) => {
  const center = (areaLength * centerPercent) / 100;
  return (
    center - length / 2 >= -allowedCm &&
    center + length / 2 <= areaLength + allowedCm
  );
};

// Checks each print against the owner's print sizes as they are now.
// Answers what is wrong, in words for the customer, or null.
export async function findAreaProblem(shirtSize: string, prints: SentPrint[]) {
  const areas = await db
    .select()
    .from(printAreas)
    .where(eq(printAreas.shirtSize, shirtSize));

  for (const print of prints) {
    const area = areas.find((area) => area.side === print.side);
    if (!area) {
      return `We can't print on the ${print.side} of size ${shirtSize} yet. Pick another size.`;
    }
    if (
      area.widthCm !== print.areaWidthCm ||
      area.heightCm !== print.areaHeightCm
    ) {
      return "Our print sizes have just changed. Wait a minute, then reload this page and place your picture again.";
    }

    const { width, height } = measurePrint(print);
    if (
      !isInside(print.centerXPercent, width, area.widthCm) ||
      !isInside(print.centerYPercent, height, area.heightCm)
    ) {
      return `The picture on the ${print.side} goes outside the area we can print.`;
    }
  }
  return null;
}
