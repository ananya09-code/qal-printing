import { inArray } from "drizzle-orm";
import { db } from "../../db/client.ts";
import { shirts } from "../../db/schema.ts";
import type { CartShirt } from "./checkCart.ts";

// Turns the cart into order lines, with the names, prices and photos from the
// database. The browser only says which shirts. Answers what is wrong, in words
// for the customer, if a shirt can't be ordered or the total they saw is old.
export async function readCart(cart: CartShirt[], seenTotalEtb: number) {
  const rows = await db
    .select()
    .from(shirts)
    .where(
      inArray(
        shirts.id,
        cart.map((line) => line.shirtId),
      ),
    );

  const items = [];
  for (const line of cart) {
    const shirt = rows.find((row) => row.id === line.shirtId);
    // The shop doesn't show shirts without a photo either.
    if (!shirt?.isVisible || !shirt.photoId) {
      return {
        error:
          "A shirt in your cart is no longer in the shop. Remove it to order the rest.",
      };
    }
    if (!shirt.isInStock) {
      return {
        error: `${shirt.name} is out of stock. Remove it to order the rest.`,
      };
    }
    if (!shirt.colors.includes(line.color) || !shirt.sizes.includes(line.size)) {
      return {
        error: `${shirt.name} no longer comes in ${line.color}, size ${line.size}. Remove it and pick again.`,
      };
    }
    items.push({
      ...line,
      shirtName: shirt.name,
      unitPriceEtb: shirt.priceEtb,
      previewId: shirt.photoId,
    });
  }

  const totalEtb = items.reduce(
    (sum, item) => sum + item.quantity * item.unitPriceEtb,
    0,
  );
  if (totalEtb !== seenTotalEtb) {
    return {
      error:
        "A price has just changed. Wait a minute, then reload this page to see the new total.",
    };
  }
  return { items };
}
