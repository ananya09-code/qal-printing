import type { Shirt } from "../../../lib/shirts";

type Filter = { name: string; isIn: (shirt: Shirt) => boolean };

const all: Filter = { name: "All", isIn: () => true };
const colors: Filter[] = [
  { name: "Black", isIn: (shirt) => shirt.colors.includes("black") },
  { name: "White", isIn: (shirt) => shirt.colors.includes("white") },
];

// The owner picks a category for each shirt. A filter that shows every shirt or
// none is left out, because pressing it would do nothing.
export function findFilters(shirts: Shirt[]): Filter[] {
  const names = [...new Set(shirts.map((shirt) => shirt.category))];
  const categories = names
    .filter((name) => name && name !== "All")
    .sort()
    .map((name) => ({
      name,
      isIn: (shirt: Shirt) => shirt.category === name,
    }));
  const useful = [...colors, ...categories].filter(({ isIn }) => {
    const count = shirts.filter(isIn).length;
    return count > 0 && count < shirts.length;
  });
  return [all, ...useful];
}
