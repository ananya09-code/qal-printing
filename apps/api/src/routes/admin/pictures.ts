import { randomUUID } from "node:crypto";
import { Hono } from "hono";
import { validator } from "hono/validator";
import { db } from "../../db/client.ts";
import { pictures } from "../../db/schema.ts";
import { saveFile } from "../../storage.ts";

// The browser shrinks pictures first. Vercel refuses requests over 4.5 MB.
const maxBytes = 4 * 1024 * 1024;
const allowedTypes = ["image/webp", "image/png"];

const checkPicture = validator("form", (form, c) => {
  const { file } = form;
  const widthPx = Number(form.widthPx);
  const heightPx = Number(form.heightPx);

  if (!(file instanceof File) || !allowedTypes.includes(file.type)) {
    return c.json({ error: "Choose a picture." }, 400);
  }
  if (file.size > maxBytes) {
    return c.json({ error: "This picture is too large." }, 400);
  }
  if (!(widthPx > 0 && heightPx > 0)) {
    return c.json({ error: "The picture has no size." }, 400);
  }
  return { file, widthPx, heightPx };
});

export const pictureRoutes = new Hono().post("/", checkPicture, async (c) => {
  const { file, widthPx, heightPx } = c.req.valid("form");
  const fileKey = `shirt-photos/${randomUUID()}`;
  await saveFile(fileKey, file);

  const [picture] = await db
    .insert(pictures)
    .values({
      fileKey,
      fileType: file.type,
      sizeBytes: file.size,
      widthPx,
      heightPx,
    })
    .returning({ id: pictures.id });

  if (!picture) throw new Error("The picture was not saved");
  return c.json(picture, 201);
});
