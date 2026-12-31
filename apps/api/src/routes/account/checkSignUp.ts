import { validator } from "hono/validator";
import { ageGroup } from "../../db/schema.ts";
import { phoneProblem, readDetails, readPhone } from "./readDetails.ts";

type AgeGroup = (typeof ageGroup.enumValues)[number];

const minPassword = 8;
const maxPassword = 100;

export const checkSignUp = validator("json", (body, c) => {
  const phone = readPhone(body?.phone);
  if (!phone) return c.json({ error: phoneProblem }, 400);

  const read = readDetails(body);
  if ("error" in read) return c.json({ error: read.error }, 400);

  const password: string = body?.password;
  if (
    typeof password !== "string" ||
    password.length < minPassword ||
    password.length > maxPassword
  ) {
    const error = `Choose a password of at least ${minPassword} characters.`;
    return c.json({ error }, 400);
  }

  // Null means they'd rather not say.
  const age: AgeGroup | null = body?.ageGroup;
  if (age !== null && !ageGroup.enumValues.includes(age)) {
    return c.json({ error: "Pick your age group." }, 400);
  }
  return { phone, password, ageGroup: age, ...read.details };
});
