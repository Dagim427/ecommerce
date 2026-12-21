import { z } from "zod";
import { idParam, optionalText } from "./common.validator.js";

export const categoryIdParam = idParam("id", "Invalid category ID");

export const categoryBodySchema = z.object({
  name: z
    .string({ error: "Category name is required" })
    .trim()
    .min(1, "Category name is required")
    .max(100, "Category name must be 100 characters or fewer"),
  description: optionalText(65535, "Description must be text"),
});
