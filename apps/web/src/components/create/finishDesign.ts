import type { DesignToSend, FileToSend } from "../../lib/orders";
import { fitInArea } from "../../lib/placement";
import type { PrintArea } from "../../lib/printAreas";
import type { SavedDesign, SavedPrint } from "../../lib/savedDesigns";
import type { DesignState, Print } from "./designHistory";
import { makePrintFile } from "./makePrintFile";
import { type CutOut, removeBackground } from "./removeBackground";
import { type Picture, readPicture } from "./readPicture";

const sides = ["front", "back"] as const;

const savePrint = ({ picture, cutOut, placement }: Print): SavedPrint => ({
  file: picture.file,
  cutOut: cutOut && { where: cutOut.where, strength: cutOut.strength },
  placement,
});

// What the cart keeps of a design
export const packDesign = (
  { color, size, prints }: DesignState,
  rest: Pick<SavedDesign, "id" | "areas" | "preview">,
): SavedDesign => ({
  ...rest,
  color,
  size,
  prints: {
    front: prints.front.map(savePrint),
    back: prints.back.map(savePrint),
  },
});

// Opens a design from the cart, to change it or to send it.
export async function unpackDesign(saved: SavedDesign): Promise<DesignState> {
  // Copies of a picture share it again, so it is opened and sent only once.
  const pictures = new Map<File, Picture>();
  const cutOuts = new Map<string, CutOut>();

  async function openPrint({ file, cutOut, placement }: SavedPrint) {
    const picture = pictures.get(file) ?? (await readPicture(file));
    pictures.set(file, picture);

    const id = crypto.randomUUID();
    if (!cutOut) return { id, picture, placement, cutOut: null };

    const pictureNumber = [...pictures.keys()].indexOf(file);
    const key = `${pictureNumber} ${cutOut.where} ${cutOut.strength}`;
    const cut = cutOuts.get(key) ?? removeBackground(picture.view, cutOut);
    cutOuts.set(key, cut);
    return { id, picture, placement, cutOut: cut };
  }

  const prints: DesignState["prints"] = { front: [], back: [] };
  for (const side of sides) {
    for (const print of saved.prints[side]) {
      prints[side].push(await openPrint(print));
    }
  }
  return { color: saved.color, size: saved.size, prints };
}

const findArea = (areas: PrintArea[], size: string, side: "front" | "back") =>
  areas.find((area) => area.shirtSize === size && area.side === side);

// Why a design in the cart can't be ordered, in words for the customer.
// The API checks the same when the order arrives.
export function findSavedProblem(
  { size, prints, areas }: SavedDesign,
  printAreas: PrintArea[],
) {
  for (const side of sides) {
    if (prints[side].length === 0) continue;
    const seen = areas[side];
    const now = findArea(printAreas, size, side);
    if (!now) {
      return `We can't print on the ${side} of ${size} any more. Edit it to pick another size.`;
    }
    if (now.widthCm !== seen?.widthCm || now.heightCm !== seen.heightCm) {
      return "Our print sizes have changed. Edit it to check your pictures, then save it.";
    }
  }
  return null;
}

// Makes the files and numbers that the order needs.
export async function finishDesign(
  saved: SavedDesign,
  quantity: number,
): Promise<DesignToSend> {
  const { color, size, prints } = await unpackDesign(saved);

  // A copied picture shares its cut-out, so each one is only made once.
  const cutFiles = new Map<CutOut, FileToSend>();
  const toSend: DesignToSend["prints"] = [];
  for (const side of sides) {
    const area = saved.areas[side];
    if (!area) continue;
    for (const [layer, print] of prints[side].entries()) {
      const { picture, cutOut, placement } = print;
      const cutFile =
        cutOut &&
        (cutFiles.get(cutOut) ?? (await makePrintFile(picture, cutOut)));
      if (cutOut && cutFile) cutFiles.set(cutOut, cutFile);
      toSend.push({
        side,
        layer,
        ...fitInArea(placement, picture, area),
        picture: cutFile ?? picture,
        original: cutFile ? picture : null,
        areaWidthCm: area.widthCm,
        areaHeightCm: area.heightCm,
      });
    }
  }
  return { color, size, quantity, preview: saved.preview, prints: toSend };
}
