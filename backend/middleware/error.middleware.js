import { AppError } from "../utils/AppError.js";
import { isZodError } from "./validate.middleware.js";

// Unknown API address
export const notFound = (req, res) => {
  res.status(404).json({ message: "Route not found" });
};


export const errorHandler = (error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  // Errors we expect, for example "Product not found"
  if (error instanceof AppError) {
    return res
      .status(error.statusCode)
      .json({ message: error.message, ...error.details });
  }

  // Validation error thrown outside the validate() middleware
  if (isZodError(error)) {
    return res.status(400).json({
      message: error.issues[0]?.message ?? "Invalid request",
      errors: error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  if (error.type === "entity.too.large") {
    return res.status(413).json({ message: "Request is too large" });
  }

  if (error instanceof SyntaxError && error.status === 400) {
    return res.status(400).json({ message: "Invalid JSON in request" });
  }

  // Other bad requests found by Express, for example a broken URL.
  if (error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ message: "Invalid request" });
  }

  // Anything else is a bug or a database problem. The full error with its
  // stack goes to the server log. The client never sees the details.
  console.error(`Unexpected error on ${req.method} ${req.originalUrl}:`, error);

  res.status(500).json({ message: "Server error" });
};
