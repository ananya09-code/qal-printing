import {
  randomBytes,
  scrypt,
  type ScryptOptions,
  timingSafeEqual,
} from "node:crypto";

// Makes each guess slow, in case the database ever leaks.
// Changing these numbers makes every saved password stop working.
const options: ScryptOptions = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 2 ** 20 };
const hashBytes = 64;

function scryptHash(password: string, salt: string) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, hashBytes, options, (error, hash) =>
      error ? reject(error) : resolve(hash),
    );
  });
}

// Saved as "salt:hash". The salt makes equal passwords look different.
export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = await scryptHash(password, salt);
  return `${salt}:${hash.toString("hex")}`;
}

export async function isPasswordCorrect(password: string, saved: string) {
  const [salt = "", savedHash = ""] = saved.split(":");
  const hash = await scryptHash(password, salt);
  return timingSafeEqual(hash, Buffer.from(savedHash, "hex"));
}
