import { validator } from "hono/validator";
import { maxPaymentFileBytes } from "../../payments/paymentPictures.ts";

const allowedTypes = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "application/pdf",
];

export const checkPaymentPicture = validator("json", (body, c) => {
  const fileType = String(body?.fileType);
  const sizeBytes = Number(body?.sizeBytes);

  if (!allowedTypes.includes(fileType)) {
    return c.json({ error: "Use a PNG, JPG, WebP or PDF file." }, 400);
  }
  if (!Number.isInteger(sizeBytes) || sizeBytes < 1) {
    return c.json({ error: "This file is empty." }, 400);
  }
  if (sizeBytes > maxPaymentFileBytes) {
    return c.json({ error: "This file is over 10 MB." }, 400);
  }
  return { fileType, sizeBytes };
});
