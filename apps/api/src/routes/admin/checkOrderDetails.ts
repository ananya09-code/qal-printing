import { validator } from "hono/validator";
import {
  phoneProblem,
  readDetails,
  readPhone,
} from "../account/readDetails.ts";
import { maxQuantity } from "../orders/checkShirtChoice.ts";
import { allSizes } from "./checkShirt.ts";

// What the owner corrects while they talk to the customer: who and where, and
// the size and number of each shirt. Shirts that are left out stay the same.
export const checkOrderDetails = validator("json", (body, c) => {
  const phone = readPhone(body?.phone);
  if (!phone) return c.json({ error: phoneProblem }, 400);

  const read = readDetails({ ...body, name: body?.customerName });
  if ("error" in read) return c.json({ error: read.error }, 400);
  const { name: customerName, ...place } = read.details;

  const sent: any[] = Array.isArray(body?.items) ? body.items : [];
  const items = sent.map((item) => ({
    id: String(item?.id),
    size: String(item?.size),
    quantity: Number(item?.quantity),
  }));
  for (const { size, quantity } of items) {
    if (!allSizes.includes(size)) {
      return c.json({ error: "Pick a size first" }, 400);
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > maxQuantity) {
      return c.json({ error: `Order 1 to ${maxQuantity} shirts.` }, 400);
    }
  }
  return { phone, customerName, ...place, items };
});
