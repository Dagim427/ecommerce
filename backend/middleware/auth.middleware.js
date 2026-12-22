import jwt from "jsonwebtoken";
import { findUserById } from "../models/user.model.js";
import { AUTH_COOKIE } from "../utils/authCookie.js";
import { getCookie } from "../utils/cookies.js";
import { isReadOnlyDemoAdmin } from "../utils/demoAdmin.js";

const SAFE_METHODS = ["GET", "HEAD", "OPTIONS"];

export const protect = async (req, res, next) => {
  const token = getCookie(req, AUTH_COOKIE);

  if (!token) {
    return res.status(401).json({
      message: "Access denied. Please login.",
    });
  }

  if (
    !SAFE_METHODS.includes(req.method) &&
    req.headers["x-requested-with"] !== "XMLHttpRequest"
  ) {
    return res.status(403).json({
      message: "Missing X-Requested-With header",
    });
  }

  let decoded;

  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });
  } catch {
    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }

  const user = await findUserById(decoded.id);

  if (!user) {
    return res.status(401).json({
      message: "User no longer exists",
    });
  }

  if (
    !SAFE_METHODS.includes(req.method) &&
    isReadOnlyDemoAdmin(user, process.env.DEMO_ADMIN_EMAIL)
  ) {
    return res.status(403).json({
      message: "The demo admin is read-only",
    });
  }

  req.user = user;

  next();
};

export const adminOnly = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({
      message: "Admin access required",
    });
  }

  next();
};
