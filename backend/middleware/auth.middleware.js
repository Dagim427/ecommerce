import jwt from "jsonwebtoken";
import { findUserById } from "../models/user.model.js";
import { AUTH_COOKIE } from "../utils/authCookie.js";
import { getCookie } from "../utils/cookies.js";

const SAFE_METHODS = ["GET", "HEAD", "OPTIONS"];

// Verify the JWT from the httpOnly login cookie.
export const protect = async (req, res, next) => {
  const token = getCookie(req, AUTH_COOKIE);

  if (!token) {
    return res.status(401).json({
      message: "Access denied. Please login.",
    });
  }

  // CSRF protection. A browser sends the cookie even when another website
  // makes the request, but another website cannot add a custom header
  // without our CORS rules allowing it. So every request that changes data
  // must carry this header (the frontend adds it to every request).
  if (
    !SAFE_METHODS.includes(req.method) &&
    req.headers["x-requested-with"] !== "XMLHttpRequest"
  ) {
    return res.status(403).json({
      message: "Missing X-Requested-With header",
    });
  }

  let decoded;

  // Only a bad token is a 401 problem.
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });
  } catch {
    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }

  // A database problem here is a server error (500), not a login problem.
  // Express 5 sends it to the error handler automatically.
  // Load current user and current role from database
  const user = await findUserById(decoded.id);

  if (!user) {
    return res.status(401).json({
      message: "User no longer exists",
    });
  }

  req.user = user;

  next();
};

// Admin authorization
export const adminOnly = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      message: "Admin access required",
    });
  }

  next();
};
