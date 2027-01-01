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

// Every back gets the numbers of its front.
export const copyFrontToBack = (inputs: AreaInput[]) =>
  inputs.map((area) => {
    const front = inputs.find(
      (other) => other.shirtSize === area.shirtSize && other.side === "front",
    );
    return front
      ? { ...area, width: front.width, height: front.height }
      : area;
  });

// What customers can't order, or null when both sides are filled in
export function findSizeWarning(inputs: AreaInput[], shirtSize: string) {
  const empty = inputs.filter(
    (area) =>
      area.shirtSize === shirtSize && !(Number(area.width) && Number(area.height)),
  );
  if (empty.length === 0) return null;
  return empty.length === sides.length
    ? `Customers can't order ${shirtSize} yet.`
    : `Customers can't print on the ${empty[0]?.side} of ${shirtSize} yet.`;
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
