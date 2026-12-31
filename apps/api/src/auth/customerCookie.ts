import type { Context } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import type { CookieOptions } from "hono/utils/cookie";
import { sessionSeconds } from "./sessions.ts";

// Not the owner's cookie: this one never opens anything under /api/admin.
const name = "qal_account";

const options: CookieOptions = {
  path: "/api", // orders need it too
  httpOnly: true, // JavaScript in the page can't read it
  secure: true, // sent over HTTPS only. Browsers also allow localhost
  sameSite: "Strict", // other websites can't use it
};

export const readCustomerCookie = (c: Context) => getCookie(c, name);

export const saveCustomerCookie = (c: Context, token: string) =>
  setCookie(c, name, token, { ...options, maxAge: sessionSeconds });

export const clearCustomerCookie = (c: Context) =>
  deleteCookie(c, name, options);
