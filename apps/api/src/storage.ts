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
