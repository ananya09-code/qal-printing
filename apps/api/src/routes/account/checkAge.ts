import { validator } from "hono/validator";
import { ageGroup } from "../../db/schema.ts";

type AgeGroup = (typeof ageGroup.enumValues)[number];

// Null means the customer skipped the question.
export const checkAge = validator("json", (body, c) => {
  const sent: AgeGroup | null = body?.ageGroup;
  if (sent !== null && !ageGroup.enumValues.includes(sent)) {
    return c.json({ error: "Pick an age group." }, 400);
  }
  return { ageGroup: sent };
});
