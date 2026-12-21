import dotenv from "dotenv";
import { z } from "zod";

// Load .env first, then check every setting the app needs.
// If something is missing the server stops right away with a clear message,
// instead of failing later on the first request.
dotenv.config({ quiet: true });

const envSchema = z
  .object({
    NODE_ENV: z.string().default("development"),
    PORT: z.coerce.number().int().min(1).max(65535).default(5000),

    DB_HOST: z
      .string({ error: "DB_HOST is missing" })
      .min(1, "DB_HOST is required"),
    DB_PORT: z.coerce.number().int().min(1).max(65535).default(3306),
    DB_USER: z
      .string({ error: "DB_USER is missing" })
      .min(1, "DB_USER is required"),
    DB_PASSWORD: z.string().default(""),
    DB_NAME: z
      .string({ error: "DB_NAME is missing" })
      .min(1, "DB_NAME is required"),

    JWT_SECRET: z
      .string({ error: "JWT_SECRET is missing" })
      .min(1, "JWT_SECRET is required"),

    // Optional: cloud storage for product images.
    CLOUDINARY_URL: z
      .string()
      .regex(/^(cloudinary:\/\/.+)?$/, "CLOUDINARY_URL must start with cloudinary://")
      .optional(),

    // Website addresses allowed to call this API (comma separated).
    CLIENT_URL: z.string().default("http://localhost:5173"),

    // Optional: SameSite setting of the login cookie. Default: "none" in
    // production (website and API on different domains), "lax" otherwise.
    // An empty value (a blank variable on the hosting platform) counts as unset.
    COOKIE_SAMESITE: z.preprocess(
      (value) =>
        typeof value === "string" ? value.trim().toLowerCase() || undefined : value,
      z.enum(["lax", "strict", "none"]).optional(),
    ),
  })
  .superRefine((env, ctx) => {
    if (env.NODE_ENV === "production" && env.JWT_SECRET.length < 32) {
      ctx.addIssue({
        code: "custom",
        path: ["JWT_SECRET"],
        message: "JWT_SECRET must be at least 32 characters in production",
      });
    }
  });

const result = envSchema.safeParse(process.env);

if (!result.success) {
  console.error("Invalid environment settings:");

  for (const issue of result.error.issues) {
    console.error(`  - ${issue.path.join(".")}: ${issue.message}`);
  }

  console.error("Copy .env.example to .env and fill in the values.");
  process.exit(1);
}

const env = result.data;

export const allowedOrigins = env.CLIENT_URL.split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

export default env;
