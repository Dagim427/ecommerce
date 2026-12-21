import jwt from "jsonwebtoken";
import { findUserById } from "../models/user.model.js";

// Verify JWT
export const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Access denied. Please login.",
    });
  }

  const token = authHeader.split(" ")[1];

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
