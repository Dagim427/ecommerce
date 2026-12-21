import env from "../config/env.js";

export const AUTH_COOKIE = "token";

const isProduction = env.NODE_ENV === "production";

const sameSite = env.COOKIE_SAMESITE ?? (isProduction ? "none" : "lax");

const baseOptions = {
  httpOnly: true,
  secure: isProduction || sameSite === "none",
  sameSite,
  path: "/",
};

export const AUTH_COOKIE_MAX_AGE = 24 * 60 * 60 * 1000;

export const setAuthCookie = (res, token) =>
  res.cookie(AUTH_COOKIE, token, {
    ...baseOptions,
    maxAge: AUTH_COOKIE_MAX_AGE,
  });

export const clearAuthCookie = (res) => res.clearCookie(AUTH_COOKIE, baseOptions);
