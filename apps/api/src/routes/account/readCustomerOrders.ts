import {
  and,
  desc,
  eq,
  getTableColumns,
  inArray,
  notInArray,
} from "drizzle-orm";
import { db } from "../../db/client.ts";
import { orderItems, orders, payments, shirts } from "../../db/schema.ts";

const mostOrders = 50;

// The orders with this phone number, newest first.
// Nobody proves that a number is theirs, so pick each field by hand. Never add the
// name, address, pin, note, payment or uploaded pictures. Only say that we are
// looking at a payment, never which one. The order's id stays out too, because it
// opens the payment page.
export async function readCustomerOrders(phone: string) {
  const orderRows = await db
    .select()
    .from(orders)
    .where(eq(orders.phone, phone))
    .orderBy(desc(orders.orderNumber))
    .limit(mostOrders);
  const itemRows = await db
    .select({ ...getTableColumns(orderItems), nameAm: shirts.nameAm })
    .from(orderItems)
    .leftJoin(shirts, eq(shirts.id, orderItems.shirtId))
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

  const checking = await db
    .select({ orderId: payments.orderId })
    .from(payments)
    .where(
      and(
        // With these, the customer has to do something. Without a problem, SQL
        // leaves the row out too. The payment page has the same list:
        // apps/web/src/components/pay/customerPaymentTexts.ts
        notInArray(payments.problem, [
          "not_completed",
          "wrong_receiver",
          "too_little",
          "already_used",
        ]),
        eq(payments.isRefused, false),
        inArray(
          payments.orderId,
          orderRows.map((order) => order.id),
        ),
      ),
    );
  const checkingIds = checking.map((row) => row.orderId);

  return orderRows.map((order) => {
    const items = itemRows.filter((item) => item.orderId === order.id);
    return {
      orderNumber: order.orderNumber,
      createdAt: order.createdAt,
      status: order.status,
      isPaid: order.isPaid,
      isPaymentChecked: !order.isPaid && checkingIds.includes(order.id),
      printingAt: order.printingAt,
      readyAt: order.readyAt,
      deliveredAt: order.deliveredAt,
      deliveryFeeEtb: order.deliveryFeeEtb,
      // Without delivery
      totalEtb: items.reduce(
        (sum, item) => sum + item.quantity * item.unitPriceEtb,
        0,
      ),
      shirts: items.map((item) => ({
        name: item.shirtName,
        nameAm: item.nameAm ?? "",
        color: item.color,
        size: item.size,
        quantity: item.quantity,
        photoId: shopPhotoIds.includes(item.previewId) ? item.previewId : null,
      })),
    };
  });
}
