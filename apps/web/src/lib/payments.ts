import { queryOptions } from "@tanstack/react-query";
import { isNotFound, notFound } from "@tanstack/react-router";
import type { InferResponseType } from "hono/client";
import { api } from "./api";

const paymentApi = api.api.orders[":id{[0-9a-f-]{36}}"].payment;

export type PaymentPageData = InferResponseType<typeof paymentApi.$get, 200>;
export type PaymentProblem = NonNullable<
  NonNullable<PaymentPageData["payment"]>["problem"]
>;

export const paymentQuery = (orderId: string) =>
  queryOptions({
    queryKey: ["payment", orderId],
    queryFn: async () => {
      const res = await paymentApi.$get({ param: { id: orderId } });
      if (res.status === 404) throw notFound();
      if (!res.ok) throw new Error("Could not load this order");
      return res.json();
    },
    retry: (count, error) => !isNotFound(error) && count < 3,
  });

// Sends the transaction number, and answers the order as it is after the check.
// The number, a receipt link or the whole Telebirr message all work.
export async function sendReceipt(orderId: string, receiptNo: string) {
  const res = await paymentApi.$post({
    param: { id: orderId },
    json: { receiptNo },
  });
  if (!res.ok) throw new Error((await res.json()).error);
  return res.json();
}

export const paymentFileTypes = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "application/pdf",
];
const maxFileBytes = 10 * 1024 * 1024;

// Sends a screenshot or receipt straight to storage, for the owner to look at.
// Answers the order as it is after that.
export async function sendPaymentPicture(orderId: string, file: File) {
  if (!paymentFileTypes.includes(file.type)) {
    throw new Error("Use a PNG, JPG, WebP or PDF file.");
  }
  if (file.size > maxFileBytes) {
    throw new Error("This file is over 10 MB. Use a smaller one.");
  }

  const res = await paymentApi.pictures.$post({
    param: { id: orderId },
    json: { fileType: file.type, sizeBytes: file.size },
  });
  if (!res.ok) throw new Error((await res.json()).error);
  const { pictureId, uploadUrl } = await res.json();

  const upload = await fetch(uploadUrl, {
    method: "PUT",
    headers: { "Content-Type": file.type },
    body: file,
  }).catch(() => null);
  if (!upload?.ok) {
    throw new Error(
      "Your file could not be sent. Check your internet and try again.",
    );
  }

  const saved = await paymentApi.pictures[":pictureId{[0-9a-f-]{36}}"].$post({
    param: { id: orderId, pictureId },
  });
  if (!saved.ok) throw new Error((await saved.json()).error);
  return saved.json();
}
