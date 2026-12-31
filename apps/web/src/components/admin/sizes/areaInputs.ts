import type { PrintArea } from "../../../lib/adminPrintAreas";
import { allSizes } from "../../../lib/adminShirts";

// What the owner typed for one side of one shirt size
export type AreaInput = Pick<PrintArea, "side" | "shirtSize"> & {
  width: string;
  height: string;
};

const sides = ["front", "back"] as const;

export function toInputs(savedAreas: PrintArea[]): AreaInput[] {
  return allSizes.flatMap((shirtSize) =>
    sides.map((side) => {
      const saved = savedAreas.find(
        (area) => area.shirtSize === shirtSize && area.side === side,
      );
      return {
        side,
        shirtSize,
        width: saved ? String(saved.widthCm) : "",
        height: saved ? String(saved.heightCm) : "",
      };
    }),
  );
}

// Leaves out the empty ones. The API checks the numbers.
export function fromInputs(inputs: AreaInput[]): PrintArea[] {
  return inputs
    .filter((area) => area.width || area.height)
    .map(({ side, shirtSize, width, height }) => ({
      side,
      shirtSize,
      widthCm: Number(width),
      heightCm: Number(height),
    }));
}
