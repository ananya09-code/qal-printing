import { validator } from "hono/validator";
import { ageGroup } from "../../db/schema.ts";
import { phoneProblem, readDetails, readPhone } from "./readDetails.ts";

type AgeGroup = (typeof ageGroup.enumValues)[number];

const minPassword = 8;
const maxPassword = 100;

// Answers what is wrong, in words for the customer, or null.
const findPasswordProblem = (password: unknown) =>
  typeof password !== "string" ||
  password.length < minPassword ||
  password.length > maxPassword
    ? `Choose a password of at least ${minPassword} characters.`
    : null;

export const checkSignUp = validator("json", (body, c) => {
  const phone = readPhone(body?.phone);
  if (!phone) return c.json({ error: phoneProblem }, 400);

  const read = readDetails(body);
  if ("error" in read) return c.json({ error: read.error }, 400);

  const password: string = body?.password;
  const problem = findPasswordProblem(password);
  if (problem) return c.json({ error: problem }, 400);

  // Null means they left it empty.
  const age: AgeGroup | null = body?.ageGroup ?? null;
  if (age !== null && !ageGroup.enumValues.includes(age)) {
    return c.json({ error: "Pick your age group." }, 400);
  }
  return { phone, password, ageGroup: age, ...read.details };
});

export const checkNewPassword = validator("json", (body, c) => {
  const oldPassword: string = body?.oldPassword;
  const password: string = body?.password;
  if (typeof oldPassword !== "string" || !oldPassword) {
    return c.json({ error: "Enter your password." }, 400);
  }
  const problem = findPasswordProblem(password);
  if (problem) return c.json({ error: problem }, 400);
  return { oldPassword, password };
});
