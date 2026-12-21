import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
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
  app.set("trust proxy", 2);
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
    // The login cookie is sent with every request from the website.
    credentials: true,
    // The custom X-Requested-With header makes the browser send a CORS
    // pre-check before every call. Let it remember the answer for 10 minutes.
    maxAge: 600,
    exposedHeaders: PAGINATION_HEADERS,
  }),
);

// Access log: one line for every request. Health checks are not logged,
// because hosting platforms call them very often.
app.use(
  morgan(env.NODE_ENV === "production" ? "combined" : "dev", {
    skip: (req) => env.NODE_ENV === "test" || req.path === "/health",
  }),
);

// Health check for hosting platforms. It is 200 only when the database
// answers, and 503 when it does not or when the server is stopping.
let isShuttingDown = false;

app.get("/health", async (req, res) => {
  res.set("Cache-Control", "no-store");

  if (isShuttingDown) {
    return res.status(503).json({ status: "shutting down" });
  }

  let timer;

  try {
    // Do not wait forever for a database that does not answer.
    await Promise.race([
      db.query("SELECT 1"),
      new Promise((_resolve, reject) => {
        timer = setTimeout(() => reject(new Error("Database timeout")), 3000);
      }),
    ]);

    res.status(200).json({ status: "ok" });
  } catch (error) {
    console.error("Health check failed:", error.message);
    res.status(503).json({ status: "database unavailable" });
  } finally {
    clearTimeout(timer);
  }
});

// General limit for all API routes: 300 requests per 15 minutes per IP.
// It runs before the body is read, so blocked requests cost very little.
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: true,
  legacyHeaders: false,
  // OPTIONS is the browser's automatic CORS check, not a real request.
  skip: (req) => env.NODE_ENV === "test" || req.method === "OPTIONS",
  message: {
    message: "Too many requests. Please try again in a few minutes.",
  },
});

app.use("/api", apiLimiter);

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

// A second limit for login only, counted per email address (10 wrong
// passwords per 15 minutes). The limit above counts per IP address, and a
// person who calls the API directly can fake that address. The email cannot
// be faked: guessing the password of one account is stopped here. Correct
// logins are not counted.
const loginEmailLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  skip: () => env.NODE_ENV === "test",
  keyGenerator: (req) =>
    `login:${String(req.body?.email ?? "").trim().toLowerCase().slice(0, 150)}`,
  validate: { keyGeneratorIpFallback: false },
  message: {
    message: "Too many failed attempts for this account. Please try again in 15 minutes.",
  },
});

app.use("/api/auth/login", authLimiter);
app.use("/api/auth/login", loginEmailLimiter);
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

// Close everything cleanly when the platform stops or restarts the app:
// finish the running requests first, then close the database pool.
const setupShutdown = (server) => {
  const shutdown = (signal) => {
    if (isShuttingDown) return;
    isShuttingDown = true;

    console.log(`${signal} received. Shutting down...`);

    // Safety net: stop anyway if something hangs.
    setTimeout(() => {
      console.error("Shutdown took too long. Forcing exit.");
      process.exit(1);
    }, 10000).unref();

    server.close(async () => {
      try {
        await db.end();
        console.log("Server and database pool closed.");
        process.exit(0);
      } catch (error) {
        console.error("Error while closing the database:", error.message);
        process.exit(1);
      }
    });
  };

  process.on("SIGTERM", () => shutdown("SIGTERM"));
  process.on("SIGINT", () => shutdown("SIGINT"));
};

const startServer = async () => {
  try {
    const connection = await db.getConnection();

    console.log("MySQL Connected Successfully!");

    connection.release();
  } catch (error) {
    console.error("Database error:", error.message);
    process.exit(1);
  }

  // Express 5 gives start-up errors (for example "port already in use")
  // to this callback.
  const server = app.listen(PORT, (error) => {
    if (error) {
      console.error("Server error:", error.message);
      process.exit(1);
    }

    console.log(`Server running on port ${PORT}`);
    console.log(`CORS allows: ${allowedOrigins.join(", ")}`);
  });

  setupShutdown(server);
};

startServer();
