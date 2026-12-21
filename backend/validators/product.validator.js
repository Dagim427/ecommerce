import { z } from "zod";
import {
  idParam,
  numberLike,
  optionalText,
  positiveId,
} from "./common.validator.js";
import { paginationQuery } from "./pagination.validator.js";

export const productIdParam = idParam("id", "Invalid product ID");

export const productBodySchema = z.object({
  name: z
    .string({ error: "Product name is required" })
    .trim()
    .min(1, "Product name is required")
    .max(200, "Product name must be 200 characters or fewer"),

  description: z
    .string({ error: "Description must be text" })
    .max(65535, "Description is too long")
    .nullish()
    .transform((value) => value ?? ""),

  // DECIMAL(10, 2): up to 99,999,999.99 with two decimals
  price: numberLike("Valid non-negative price is required")
    .pipe(
      z
        .number()
        .nonnegative("Valid non-negative price is required")
        .max(99999999.99, "Price is too large"),
    )
    .refine(
      (price) => Math.abs(price * 100 - Math.round(price * 100)) < 1e-6,
      "Price can have at most 2 decimal places",
    ),

  stock: numberLike("Stock must be a non-negative whole number").pipe(
    z
      .number()
      .int("Stock must be a non-negative whole number")
      .nonnegative("Stock must be a non-negative whole number")
      .max(2147483647, "Stock is too large"),
  ),

  // Optional. Empty string, null or missing means "no category".
  category_id: z
    .preprocess(
      (value) => (value === "" ? null : value),
      positiveId("Invalid category ID").nullish(),
    )
    .transform((value) => value ?? null),

  image_url: z
    .string({ error: "Image URL must be text" })
    .trim()
    .max(500, "Image URL must be 500 characters or fewer")
    .nullish()
    .transform((value) => value || null),
});

export const PRODUCT_SORTS = ["newest", "price_asc", "price_desc"];

// GET /api/products?search=shoe&category=2&sort=price_asc&page=1&limit=12
// Everything is optional. Without page and limit the full list is returned.
export const productListQuery = paginationQuery.extend({
  search: z
    .string()
    .trim()
    .max(100, "search must be 100 characters or fewer")
    .optional(),

  category: z
    .string()
    .regex(/^\d+$/, "category must be a valid category ID")
    .transform(Number)
    .pipe(
      z
        .number()
        .int("category must be a valid category ID")
        .positive("category must be a valid category ID")
        .max(2147483647, "category must be a valid category ID"),
    )
    .optional(),

  sort: z
    .enum(PRODUCT_SORTS, {
      error: `sort must be one of: ${PRODUCT_SORTS.join(", ")}`,
    })
    .optional(),
});
