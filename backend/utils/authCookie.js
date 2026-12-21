import env from "../config/env.js";

// The login token lives in an httpOnly cookie, so JavaScript on the page
// (and therefore an XSS attack) can never read it.
export const AUTH_COOKIE = "token";

const isProduction = env.NODE_ENV === "production";

// The website and the API are often on different domains (Vercel + Render).
// Then the cookie must be SameSite=None (and Secure). On one domain, or on
// localhost, Lax is the safer choice. COOKIE_SAMESITE can override this.
const sameSite = env.COOKIE_SAMESITE ?? (isProduction ? "none" : "lax");

const baseOptions = {
  httpOnly: true,
  secure: isProduction || sameSite === "none",
  sameSite,
  path: "/",
};

// Same lifetime as the token itself (see auth.service.js): one day.
export const AUTH_COOKIE_MAX_AGE = 24 * 60 * 60 * 1000;

export const setAuthCookie = (res, token) =>
  res.cookie(AUTH_COOKIE, token, {
    ...baseOptions,
    maxAge: AUTH_COOKIE_MAX_AGE,
  });

export const clearAuthCookie = (res) => res.clearCookie(AUTH_COOKIE, baseOptions);
