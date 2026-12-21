import express from "express";
import cors from "cors";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import path from "path";

import env, { allowedOrigins } from "./config/env.js";
import db from "./config/database.js";
import authRoutes from "./routes/auth.routes.js";
import productRoutes from "./routes/product.routes.js";
import categoryRoutes from "./routes/category.routes.js";
import cartRoutes from "./routes/cart.routes.js";
import orderRoutes from "./routes/order.routes.js";
import adminOrderRoutes from "./routes/admin.order.routes.js";
import reviewRoutes from "./routes/review.routes.js";
import { notFound, errorHandler } from "./middleware/error.middleware.js";
import { PAGINATION_HEADERS } from "./utils/pagination.js";

const app = express();

// When the app runs behind a proxy (Render, Railway), use the real client IP.
if (env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

// Security headers. The frontend runs on another port, so product images
// from /uploads must be allowed to load from other origins.
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  }),
);

// Only the frontend website may call this API.
// Use CLIENT_URL in .env. Separate several addresses with a comma.
// The pagination headers are exposed so the frontend can read them.
//
// While developing (not production), any localhost or 127.0.0.1 port is also
// allowed, so a different Vite port or "127.0.0.1" instead of "localhost"
// does not cause a CORS error. In production only CLIENT_URL is allowed.
const LOCAL_ORIGIN = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

const isAllowedOrigin = (origin) =>
  allowedOrigins.includes(origin) ||
  (env.NODE_ENV !== "production" && LOCAL_ORIGIN.test(origin));

app.use(
  cors({
    // Requests with no Origin (Postman, curl) are not browser calls.
    origin: (origin, callback) =>
      callback(null, !origin || isAllowedOrigin(origin)),
    exposedHeaders: PAGINATION_HEADERS,
  }),
);

// Limit the size of JSON requests.
app.use(express.json({ limit: "100kb" }));

app.use("/uploads", express.static(path.resolve("uploads")));

// Slow down password guessing: 20 login or register tries per 15 minutes.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  // Automated tests make many login calls, so the limit is off for them.
  skip: () => env.NODE_ENV === "test",
  message: {
    message: "Too many attempts. Please try again in 15 minutes.",
  },
});

app.use("/api/auth/login", authLimiter);
app.use("/api/auth/register", authLimiter);

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin/orders", adminOrderRoutes);
app.use("/api/reviews", reviewRoutes);

app.get("/", (req, res) => {
  res.json({
    message: "E-commerce API is running!",
  });
});

app.use(notFound);
app.use(errorHandler);

// Start server
const PORT = env.PORT;

const startServer = async () => {
  try {
    const connection = await db.getConnection();

    console.log("MySQL Connected Successfully!");

    connection.release();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(`CORS allows: ${allowedOrigins.join(", ")}`);
    });
  } catch (error) {
    console.error("Database error:", error.message);
    process.exit(1);
  }
};

startServer();
