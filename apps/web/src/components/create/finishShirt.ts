import type { FileToSend, ShirtToOrder } from "../../lib/orders";
import { makePrintFile } from "./makePrintFile";
import type { CutOut } from "./removeBackground";
import type { ShirtStage } from "./shirt-view/ShirtStage";
import type { Side } from "./shirt-view/shirtTypes";
import type { Design } from "./useDesign";

const sides: Side[] = ["front", "back"];

// Why the shirt can't be ordered yet, in words for the customer
export function findDesignProblem(design: Design) {
  const { look, areas, size, areAreasLoading } = design;
  const printed = sides.filter((side) => look.prints[side].length > 0);
  if (printed.length === 0) return "Add a picture to order this shirt.";
  if (areAreasLoading) return "Checking the print sizes…";
  const missing = printed.find((side) => !areas[side]);
  return missing
    ? `We can't print on the ${missing} of ${size} yet. Pick another size.`
    : null;
}

// Everything the order needs to know about the shirt
export async function finishShirt(
  { look, size, areas }: Design,
  stage: ShirtStage | null,
): Promise<Omit<ShirtToOrder, "quantity">> {
  if (!stage) throw new Error("The shirt is still loading.");
  const { blob, ...previewSize } = await stage.takePreview();

  // A copied picture shares its cut-out, so each one is only made once.
  const cutFiles = new Map<CutOut, FileToSend>();
  const prints: ShirtToOrder["prints"] = [];
  for (const side of sides) {
    const area = areas[side];
    if (!area) continue;
    for (const [layer, print] of look.prints[side].entries()) {
      const { picture, cutOut, placement } = print;
      const cutFile =
        cutOut &&
        (cutFiles.get(cutOut) ?? (await makePrintFile(picture, cutOut)));
      if (cutOut && cutFile) cutFiles.set(cutOut, cutFile);
      prints.push({
        side,
        layer,
        ...placement,
        picture: cutFile ?? picture,
        original: cutFile ? picture : null,
        areaWidthCm: area.widthCm,
        areaHeightCm: area.heightCm,
      });
    }
  }

  return {
    color: look.color,
    size,
    preview: { file: blob, ...previewSize },
    prints,
  };
}
