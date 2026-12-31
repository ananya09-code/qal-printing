import { validator } from "hono/validator";
import { shirtSide } from "../../db/schema.ts";
import { allSizes } from "./checkShirt.ts";

const isLengthValid = (cm: number) => cm >= 1 && cm <= 100;

export const checkPrintAreas = validator("json", (body, c) => {
  if (!Array.isArray(body)) {
    return c.json({ error: "Send a list of print sizes." }, 400);
  }

  const areas = [];
  for (const shirtSize of allSizes) {
    for (const side of shirtSide.enumValues) {
      const sent = body.find(
        (area) => area?.shirtSize === shirtSize && area.side === side,
      );
      if (!sent) continue;

      const widthCm = Number(sent.widthCm);
      const heightCm = Number(sent.heightCm);
      if (!isLengthValid(widthCm) || !isLengthValid(heightCm)) {
        return c.json(
          {
            error: `Size ${shirtSize}, ${side}: enter a width and a height from 1 to 100 cm, or leave both empty.`,
          },
          400,
        );
      }
      areas.push({ side, shirtSize, widthCm, heightCm });
    }
  }
  return areas;
});
