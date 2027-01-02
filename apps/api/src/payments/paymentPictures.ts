import { randomUUID } from "node:crypto";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "../db/client.ts";
import { orders, paymentPictures, payments } from "../db/schema.ts";
import { createUploadLink, inspectFile } from "../storage.ts";

export const maxPaymentPictures = 3;
export const maxPaymentFileBytes = 10 * 1024 * 1024;
// An upload can fail, so an order gets more links than pictures.
const maxLinks = 10;

// Answers a link to send one file to, or null if the order had too many.
export async function startPaymentPicture(
  orderId: string,
  fileType: string,
  sizeBytes: number,
) {
  const picture = await db.transaction(async (tx) => {
    // Many at once wait for each other here, so they can't pass the limit.
    await tx
      .select({ id: orders.id })
      .from(orders)
      .where(eq(orders.id, orderId))
      .for("update");
    const links = await tx.$count(
      paymentPictures,
      eq(paymentPictures.orderId, orderId),
    );
    if (links >= maxLinks) return null;

    const [row] = await tx
      .insert(paymentPictures)
      .values({ orderId, fileKey: `payment-pictures/${randomUUID()}` })
      .returning();
    return row;
  });
  if (!picture) return null;

  const { id, fileKey } = picture;
  const uploadUrl = await createUploadLink(fileKey, fileType, sizeBytes);
  return { pictureId: id, uploadUrl };
}

// Looks at the file in storage, then shows it to the owner.
export async function savePaymentPicture(
  orderId: string,
  pictureId: string,
): Promise<"saved" | "bad_file" | "not_needed"> {
  const isWaiting = and(
    eq(paymentPictures.id, pictureId),
    eq(paymentPictures.orderId, orderId),
    isNull(paymentPictures.fileType),
  );
  const [picture] = await db.select().from(paymentPictures).where(isWaiting);
  // It was already saved, or it belongs to another order.
  if (!picture) return "not_needed";

  const file = await inspectFile(picture.fileKey);
  if (!file || file.sizeBytes > maxPaymentFileBytes) return "bad_file";

  return db.transaction(async (tx) => {
    const [order] = await tx
      .select({ isPaid: orders.isPaid })
      .from(orders)
      .where(eq(orders.id, orderId))
      .for("update");
    const saved = await tx
      .select({ fileType: paymentPictures.fileType })
      .from(paymentPictures)
      .where(eq(paymentPictures.orderId, orderId));
    const count = saved.filter((row) => row.fileType !== null).length;
    if (!order || order.isPaid || count >= maxPaymentPictures) {
      return "not_needed";
    }

    const [changed] = await tx
      .update(paymentPictures)
      .set({ fileType: file.fileType })
      .where(isWaiting)
      .returning();
    if (!changed) return "not_needed";
    // The owner looks again, also after saying that the money didn't come.
    // Without a transaction number, the picture is all there is to look at.
    await tx
      .insert(payments)
      .values({
        orderId,
        receiptNo: "",
        isConfirmed: false,
        problem: "only_picture",
      })
      .onConflictDoUpdate({
        target: [payments.orderId, payments.receiptNo],
        set: { isRefused: false, isCounted: false, createdAt: new Date() },
      });
    return "saved";
  });
}
