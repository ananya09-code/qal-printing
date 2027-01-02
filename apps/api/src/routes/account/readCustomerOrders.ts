import { desc, eq, getTableColumns, inArray, or } from "drizzle-orm";
import type { Customer } from "../../auth/customerSessions.ts";
import { db } from "../../db/client.ts";
import { orderItems, orders, payments, shirts } from "../../db/schema.ts";
import {
  addUp,
  isForOwner,
  isOpen,
  readPaidEtb,
  roundEtb,
} from "../../payments/orderMoney.ts";

const mostOrders = 50;

// The orders with this phone number, newest first.
// Nobody proves that a number is theirs, so pick each field by hand. Never add the
// name, address, pin, note, payment or uploaded pictures. Only say that we are
// looking at a payment, never which one. The order's id opens the payment page,
// so only the account that sent the order gets it.
export async function readCustomerOrders({ id, phone }: Customer) {
  const orderRows = await db
    .select()
    .from(orders)
    // Also the ones where the owner corrected the phone number
    .where(or(eq(orders.phone, phone), eq(orders.customerId, id)))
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

  const paymentRows = await db
    .select()
    .from(payments)
    .where(
      inArray(
        payments.orderId,
        orderRows.map((order) => order.id),
      ),
    );

  return orderRows.map((order) => {
    const items = itemRows.filter((item) => item.orderId === order.id);
    const totalEtb = addUp(items);
    const paidEtb = readPaidEtb(order, totalEtb);
    return {
      id: order.customerId === id ? order.id : null,
      orderNumber: order.orderNumber,
      createdAt: order.createdAt,
      status: order.status,
      isPaid: order.isPaid,
      isPaymentChecked:
        !order.isPaid &&
        paymentRows.some(
          (row) => row.orderId === order.id && isOpen(row) && isForOwner(row),
        ),
      printingAt: order.printingAt,
      readyAt: order.readyAt,
      deliveredAt: order.deliveredAt,
      deliveryFeeEtb: order.deliveryFeeEtb,
      // Without delivery
      totalEtb,
      paidEtb,
      leftEtb: Math.max(0, roundEtb(totalEtb - paidEtb)),
      tooMuchEtb: Math.max(0, roundEtb(paidEtb - totalEtb)),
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
