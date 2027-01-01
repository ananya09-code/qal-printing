import { desc, eq, inArray } from "drizzle-orm";
import { db } from "../../db/client.ts";
import { orderItems, orders, shirts } from "../../db/schema.ts";

const mostOrders = 50;

// The orders with this phone number, newest first.
// Nobody proves that a number is theirs, so pick each field by hand. Never add the
// name, address, pin, note, payment or uploaded pictures. The order's id stays out
// too, because it opens the payment page.
export async function readCustomerOrders(phone: string) {
  const orderRows = await db
    .select()
    .from(orders)
    .where(eq(orders.phone, phone))
    .orderBy(desc(orders.orderNumber))
    .limit(mostOrders);
  const itemRows = await db
    .select()
    .from(orderItems)
    .where(
      inArray(
        orderItems.orderId,
        orderRows.map((order) => order.id),
      ),
    );

  // Only photos that are in the shop. A customer's own design never is, so it
  // shows as a blank shirt.
  const shopPhotos = await db
    .select({ photoId: shirts.photoId })
    .from(shirts)
    .where(
      inArray(
        shirts.photoId,
        itemRows.map((item) => item.previewId),
      ),
    );
  const shopPhotoIds = shopPhotos.map((row) => row.photoId);

  return orderRows.map((order) => {
    const items = itemRows.filter((item) => item.orderId === order.id);
    return {
      orderNumber: order.orderNumber,
      createdAt: order.createdAt,
      status: order.status,
      isPaid: order.isPaid,
      // Without delivery
      totalEtb: items.reduce(
        (sum, item) => sum + item.quantity * item.unitPriceEtb,
        0,
      ),
      shirts: items.map((item) => ({
        name: item.shirtName,
        color: item.color,
        size: item.size,
        quantity: item.quantity,
        photoId: shopPhotoIds.includes(item.previewId) ? item.previewId : null,
      })),
    };
  });
}
