import { allColors, allSizes } from "../admin/checkShirt.ts";

export const maxQuantity = 20;

// Checks the color, size and quantity. The body can be anything until then.
// Answers the choice, or what is wrong in words for the customer.
export function checkShirtChoice(sent: any) {
  const choice = {
    color: String(sent?.color),
    size: String(sent?.size),
    quantity: Number(sent?.quantity),
  };

  if (!allColors.includes(choice.color) || !allSizes.includes(choice.size)) {
    return { error: "Pick a color and a size." };
  }
  if (
    !Number.isInteger(choice.quantity) ||
    choice.quantity < 1 ||
    choice.quantity > maxQuantity
  ) {
    return { error: `Order 1 to ${maxQuantity} shirts.` };
  }
  return { choice };
}
