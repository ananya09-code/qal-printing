import type { ShirtLine } from "../../lib/cart";
import type { Shirt } from "../../lib/shirts";

// Why this shirt can't be ordered any more, in words for the customer.
// The API checks the same when the order arrives.
export function findCartProblem(line: ShirtLine, shirt: Shirt | undefined) {
  if (!shirt) return "This shirt is no longer in the shop.";
  if (!shirt.isInStock) return "Out of stock";
  if (!shirt.colors.includes(line.color) || !shirt.sizes.includes(line.size)) {
    return "No longer comes in this color and size.";
  }
  if (shirt.soldOutSizes.includes(line.size)) {
    return "This size is sold out. Pick another one.";
  }
  return null;
}
