import { validator } from "hono/validator";
import { readDetails } from "./readDetails.ts";

export const checkDetails = validator("json", (body, c) => {
  const read = readDetails(body);
  if ("error" in read) return c.json({ error: read.error }, 400);
  return read.details;
});
