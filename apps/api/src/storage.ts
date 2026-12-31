import { AwsClient } from "aws4fetch";
import { env } from "./env.ts";

// R2 speaks the same language as Amazon S3, so an S3 client works.
function connect() {
  const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET } =
    env;
  if (
    !R2_ACCOUNT_ID ||
    !R2_ACCESS_KEY_ID ||
    !R2_SECRET_ACCESS_KEY ||
    !R2_BUCKET
  ) {
    throw new Error("The R2 settings are missing. See apps/api/.env.example.");
  }

  return {
    client: new AwsClient({
      accessKeyId: R2_ACCESS_KEY_ID,
      secretAccessKey: R2_SECRET_ACCESS_KEY,
      service: "s3",
      region: "auto",
    }),
    bucketUrl: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${R2_BUCKET}`,
  };
}

export async function saveFile(fileKey: string, file: File) {
  const { client, bucketUrl } = connect();
  const res = await client.fetch(`${bucketUrl}/${fileKey}`, {
    method: "PUT",
    headers: { "Content-Type": file.type },
    body: await file.arrayBuffer(),
  });
  if (!res.ok) throw new Error(`R2 refused the file: ${await res.text()}`);
}

export async function readFile(fileKey: string) {
  const { client, bucketUrl } = connect();
  const res = await client.fetch(`${bucketUrl}/${fileKey}`);
  if (!res.ok || !res.body) {
    throw new Error(`R2 could not send the file: ${await res.text()}`);
  }
  return res.body;
}

export async function deleteFile(fileKey: string) {
  const { client, bucketUrl } = connect();
  const res = await client.fetch(`${bucketUrl}/${fileKey}`, {
    method: "DELETE",
  });
  if (!res.ok) throw new Error(`R2 kept the file: ${await res.text()}`);
}

// Vercel refuses requests over 4.5 MB, so big pictures don't go through the
// API. The browser sends them straight to R2 with a link that works for ten
// minutes, for this one file, and only with this exact type and size.
export async function createUploadLink(
  fileKey: string,
  fileType: string,
  sizeBytes: number,
) {
  const { client, bucketUrl } = connect();
  const request = await client.sign(
    `${bucketUrl}/${fileKey}?X-Amz-Expires=600`,
    {
      method: "PUT",
      headers: {
        "Content-Type": fileType,
        "Content-Length": String(sizeBytes),
      },
      aws: { signQuery: true, allHeaders: true },
    },
  );
  return request.url;
}

// A link to a private file that works for five minutes.
// With a downloadName, the browser saves the file instead of opening it.
export async function createReadLink(fileKey: string, downloadName?: string) {
  const { client, bucketUrl } = connect();
  const url = new URL(`${bucketUrl}/${fileKey}`);
  url.searchParams.set("X-Amz-Expires", "300");
  if (downloadName) {
    url.searchParams.set(
      "response-content-disposition",
      `attachment; filename="${downloadName}"`,
    );
  }
  const request = await client.sign(url, { aws: { signQuery: true } });
  return request.url;
}

// What the first bytes of each kind of file look like, in hex
const fileStarts = [
  { fileType: "image/png", start: /^89504e470d0a1a0a/ },
  { fileType: "image/jpeg", start: /^ffd8ff/ },
  // "RIFF", four bytes for the size, "WEBP"
  { fileType: "image/webp", start: /^52494646.{8}57454250/ },
  { fileType: "application/pdf", start: /^255044462d/ },
];

// Reads the start of a file to see what it really is, whatever it was called.
// Answers null if there is no such file, or it is another kind of file.
export async function inspectFile(fileKey: string) {
  const { client, bucketUrl } = connect();
  const res = await client.fetch(`${bucketUrl}/${fileKey}`, {
    headers: { Range: "bytes=0-11" },
  });
  if (res.status === 404 || res.status === 416) return null;
  if (!res.ok) throw new Error(`R2 could not send it: ${await res.text()}`);

  const start = Buffer.from(await res.arrayBuffer()).toString("hex");
  const fileType = fileStarts.find((known) => known.start.test(start))?.fileType;
  // Looks like "bytes 0-11/123456". The last number is the whole file.
  const sizeBytes = Number(res.headers.get("Content-Range")?.split("/")[1]);
  return fileType && sizeBytes ? { fileType, sizeBytes } : null;
}

// Pictures to print can only be a PNG or a JPG. Answers null for anything else.
export async function inspectPicture(fileKey: string) {
  const file = await inspectFile(fileKey);
  const isPrintable =
    file?.fileType === "image/png" || file?.fileType === "image/jpeg";
  return isPrintable ? file : null;
}
