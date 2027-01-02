import { and, eq } from "drizzle-orm";
import { db } from "../../db/client.ts";
import {
  deliveryPrices,
  orderItemPrints,
  orderItems,
  orders,
  pictures,
  printAreas,
} from "../../db/schema.ts";
import {
  addUp,
  lockOrderMoney,
  saveOrderMoney,
  type Transaction,
} from "../../payments/orderMoney.ts";
import { fitPrint } from "./fitPrint.ts";

type OrderDetails = {
  phone: string;
  customerName: string;
  subCity: string;
  landmark: string | null;
  latitude: number | null;
  longitude: number | null;
  items: { id: string; size: string; quantity: number }[];
};

// Undoes everything in the transaction, and tells the owner why.
class CannotChange extends Error {}

// The cm on an order are a copy, so a new size needs the print sizes of today.
async function resizePrints(tx: Transaction, itemId: string, size: string) {
  const prints = await tx
    .select({
      print: orderItemPrints,
      widthPx: pictures.widthPx,
      heightPx: pictures.heightPx,
    })
    .from(orderItemPrints)
    .innerJoin(pictures, eq(pictures.id, orderItemPrints.pictureId))
    .where(eq(orderItemPrints.orderItemId, itemId));

  for (const { print, ...picture } of prints) {
    const [area] = await tx
      .select()
      .from(printAreas)
      .where(
        and(eq(printAreas.side, print.side), eq(printAreas.shirtSize, size)),
      );
    if (!area) {
      throw new CannotChange(
        `We can't print on the ${print.side} of size ${size} yet. Pick another size.`,
      );
    }
    await tx
      .update(orderItemPrints)
      .set(fitPrint(print, picture, area))
      .where(eq(orderItemPrints.id, print.id));
  }
}

// A shirt keeps the price it was ordered at, so only the number of shirts changes
// the total. Answers what is wrong, or null.
export async function saveOrderDetails(
  orderId: string,
  { items: changed, ...contact }: OrderDetails,
): Promise<string | null> {
  try {
    await db.transaction(async (tx) => {
      const money = await lockOrderMoney(tx, orderId);
      if (!money) throw new CannotChange("Order not found.");
      const { order, items, paidEtb } = money;
      if (order.status === "delivered" || order.status === "cancelled") {
        throw new CannotChange("This order is finished, so it can't change.");
      }

      const newItems = [];
      for (const item of items) {
        const { size, quantity } =
          changed.find(({ id }) => id === item.id) ?? item;
        if (size !== item.size) await resizePrints(tx, item.id, size);
        if (size !== item.size || quantity !== item.quantity) {
          await tx
            .update(orderItems)
            .set({ size, quantity })
            .where(eq(orderItems.id, item.id));
        }
        newItems.push({ ...item, quantity });
      }

      let { deliveryFeeEtb } = order;
      if (contact.subCity !== order.subCity) {
        const [delivery] = await tx
          .select()
          .from(deliveryPrices)
          .where(eq(deliveryPrices.subCity, contact.subCity));
        deliveryFeeEtb = delivery?.priceEtb ?? null;
      }
      await tx
        .update(orders)
        .set({ ...contact, deliveryFeeEtb })
        .where(eq(orders.id, orderId));
      // With another total, a paid order can have money missing, or too much.
      await saveOrderMoney(tx, orderId, paidEtb, addUp(newItems));
    });
    return null;
  } catch (error) {
    if (error instanceof CannotChange) return error.message;
    throw error;
  }
}
