import { readFile } from "node:fs/promises";
import { createInterface } from "node:readline/promises";
import { hc } from "hono/client";
import type { AppType } from "../app.ts";
import { photoSize, prints, sharedDetails } from "./prints.ts";

// Adds the prints through the site's own admin API, as the owner would.
// Safe to run again: prints that are already there are skipped.

const liveSite = "https://qalprinting0.vercel.app";
const photoFolder = new URL("../../../web/src/assets/shirts/", import.meta.url);

async function stopIfFailed(res: Response, action: string) {
  if (res.ok) return;
  const answer = await res.text();
  const hint = res.status >= 500 ? " The site's log in Vercel says why." : "";
  throw new Error(
    `${action} failed (${res.status}): ${answer.slice(0, 200)}${hint}`,
  );
}

// Uses the login from the environment, or asks for it.
async function getLogin() {
  const { QAL_ADMIN_EMAIL, QAL_ADMIN_PASSWORD } = process.env;
  if (QAL_ADMIN_EMAIL && QAL_ADMIN_PASSWORD) {
    return { email: QAL_ADMIN_EMAIL, password: QAL_ADMIN_PASSWORD };
  }

  const terminal = createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  const email = await terminal.question("Admin email: ");
  const password = await terminal.question("Password (it shows as you type): ");
  terminal.close();
  return { email, password };
}

async function signIn(site: string) {
  const res = await hc<AppType>(site).api.admin["sign-in"].$post({
    json: await getLogin(),
  });
  await stopIfFailed(res, "Signing in");

  const cookie = res.headers.getSetCookie()[0]?.split(";")[0] ?? "";
  return hc<AppType>(site, { headers: { Cookie: cookie } }).api.admin;
}

type AdminApi = Awaited<ReturnType<typeof signIn>>;

async function addPrint(admin: AdminApi, print: (typeof prints)[number]) {
  const photo = await readFile(new URL(print.file, photoFolder));
  const file = new File([photo], print.file, { type: "image/webp" });

  const pictureRes = await admin.pictures.$post({
    form: { file, ...photoSize },
  });
  await stopIfFailed(pictureRes, `Uploading the photo of "${print.name}"`);
  const picture = (await pictureRes.json()) as { id: string };

  const shirtRes = await admin.shirts.$post({
    json: {
      ...sharedDetails,
      name: print.name,
      description: print.description,
      colors: [print.color],
      photoId: picture.id,
    },
  });
  await stopIfFailed(shirtRes, `Adding "${print.name}"`);
}

async function addPrints(site: string) {
  const admin = await signIn(site);

  const res = await admin.shirts.$get();
  await stopIfFailed(res, "Loading the shirts");
  const savedNames = (await res.json()).map((shirt) => shirt.name);

  for (const print of prints) {
    if (savedNames.includes(print.name)) {
      console.log(`Already there: ${print.name}`);
      continue;
    }
    await addPrint(admin, print);
    console.log(`Added: ${print.name}`);
  }
}

// To use another address: pnpm add-prints http://localhost:5173
const site = process.argv[2] ?? liveSite;
console.log(`Adding the prints to ${site}`);

try {
  await addPrints(site);
  console.log("Done.");
} catch (error) {
  console.error(`\nStopped. ${error instanceof Error ? error.message : error}`);
  process.exitCode = 1;
}
