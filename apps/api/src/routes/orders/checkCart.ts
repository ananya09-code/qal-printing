import { validator } from "hono/validator";
import { readText } from "../account/readDetails.ts";
import { checkDesign, type SentDesign } from "./checkDesign.ts";
import { checkShirtChoice } from "./checkShirtChoice.ts";

export type CartShirt = {
  shirtId: string;
  color: string;
  size: string;
  quantity: number;
};

const maxLines = 30;
const maxDesigns = 10;
const uuid = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

export const checkCart = validator("json", (body, c) => {
  // Made by the browser, so sending the same order again is still one order.
  const id = String(body?.id);
  if (!uuid.test(id)) {
    const error = "Please reload this page, then send your order again.";
    return c.json({ error }, 400);
  }

  const sent: any[] = Array.isArray(body?.shirts) ? body.shirts : [];
  const sentDesigns: any[] = Array.isArray(body?.designs) ? body.designs : [];
  const lineCount = sent.length + sentDesigns.length;
  if (lineCount === 0) return c.json({ error: "Your cart is empty." }, 400);
  if (sentDesigns.length > maxDesigns) {
    const error = `Order up to ${maxDesigns} of your own designs at a time.`;
    return c.json({ error }, 400);
  }
  if (lineCount > maxLines) {
    const error = `Order up to ${maxLines} different shirts at a time.`;
    return c.json({ error }, 400);
  }

  const cart: CartShirt[] = [];
  for (const shirt of sent) {
    const shirtId = String(shirt?.shirtId);
    if (!uuid.test(shirtId)) return c.json({ error: "Shirt not found." }, 400);

    const picked = checkShirtChoice(shirt);
    if ("error" in picked) return c.json({ error: picked.error }, 400);
    cart.push({ shirtId, ...picked.choice });
  }

  const designs: SentDesign[] = [];
  for (const sentDesign of sentDesigns) {
    const checked = checkDesign(sentDesign);
    if ("error" in checked) return c.json({ error: checked.error }, 400);
    designs.push(checked.design);
  }

  return {
    id,
    note: readText(body?.note, 1000) || null,
    shirts: cart,
    designs,
    // Only compared with the real total. It never decides what is charged.
    totalEtb: Number(body?.totalEtb),
  };
});
