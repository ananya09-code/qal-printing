import { validator } from "hono/validator";

const allowedTypes = ["image/png", "image/jpeg"];
export const maxPictureBytes = 25 * 1024 * 1024;

export const checkUpload = validator("json", (body, c) => {
  const fileType = String(body.fileType);
  const sizeBytes = Number(body.sizeBytes);

  if (!allowedTypes.includes(fileType)) {
    return c.json({ error: "Use a PNG or JPG picture." }, 400);
  }
  if (!Number.isInteger(sizeBytes) || sizeBytes < 1) {
    return c.json({ error: "This picture is empty." }, 400);
  }
  if (sizeBytes > maxPictureBytes) {
    return c.json({ error: "This picture is over 25 MB." }, 400);
  }
  return { fileType, sizeBytes };
});
