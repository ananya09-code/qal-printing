import type { Side } from "./shirt-view/shirtTypes";
import type { Design } from "./useDesign";

const sides: Side[] = ["front", "back"];

// Why the shirt can't go in the cart yet, in words for the customer
export function findDesignProblem(design: Design) {
  const { look, areas, size, areAreasLoading } = design;
  const printed = sides.filter((side) => look.prints[side].length > 0);
  if (printed.length === 0) return "Add a picture or words first.";
  if (areAreasLoading) return "Checking the print sizes…";
  if (!size) return "Pick a size first.";
  const missing = printed.find((side) => !areas[side]);
  return missing
    ? `We can't print on the ${missing} of ${size} yet. Pick another size.`
    : null;
}
