import type { Context } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import type { CookieOptions } from "hono/utils/cookie";
import { sessionSeconds } from "./sessions.ts";

const name = "qal_admin";

const options: CookieOptions = {
  path: "/api/admin",
  httpOnly: true, // JavaScript in the page can't read it
  secure: true, // sent over HTTPS only. Browsers also allow localhost
  sameSite: "Strict", // other websites can't use it
};

export const readSessionCookie = (c: Context) => getCookie(c, name);

export const saveSessionCookie = (c: Context, token: string) =>
  setCookie(c, name, token, { ...options, maxAge: sessionSeconds });

export const clearSessionCookie = (c: Context) =>
  deleteCookie(c, name, options);
