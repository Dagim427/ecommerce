import { z } from "zod";
import { idParam } from "./common.validator.js";

export const reviewProductParam = idParam("productId", "Invalid product ID");
export const reviewIdParam = idParam("reviewId", "Invalid review ID");

const ratingMessage = "Rating must be an integer from 1 to 5";

// Used for both adding and editing a review.
export const reviewBodySchema = z.object({
  rating: z
    .number({ error: ratingMessage })
    .int(ratingMessage)
    .min(1, ratingMessage)
    .max(5, ratingMessage),

  comment: z
    .string({ error: "Comment must be text" })
    .trim()
    .max(5000, "Comment must be 5000 characters or fewer")
    .nullish()
    .transform((value) => value || null),
});
