import { z } from "zod";
import { MAX_LIMIT } from "../utils/pagination.js";

const wholeNumber = (message) =>
  z
    .string({ error: message })
    .regex(/^\d+$/, message)
    .transform(Number)
    .pipe(z.number().int(message).min(1, message));

// ?page=2&limit=20 (both optional)
export const paginationQuery = z.object({
  page: wholeNumber("page must be a whole number of 1 or more").optional(),
  limit: wholeNumber("limit must be a whole number of 1 or more")
    .pipe(z.number().max(MAX_LIMIT, `limit cannot be more than ${MAX_LIMIT}`))
    .optional(),
});
