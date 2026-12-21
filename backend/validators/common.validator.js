import { z } from "zod";

// "12" (from the URL) -> 12. Anything else fails with the given message.
export const idParam = (name, message) =>
  z.object({
    [name]: z
      .string({ error: message })
      .regex(/^\d+$/, message)
      .transform(Number)
      .refine((id) => Number.isSafeInteger(id) && id > 0, message),
  });

// A number sent as 5 or "5". Empty strings and other text are rejected.
export const numberLike = (message) =>
  z.preprocess(
    (value) =>
      typeof value === "string" && value.trim() !== "" ? Number(value) : value,
    z.number({ error: message }).finite(message),
  );

// A positive whole number sent as 5 or "5".
export const positiveId = (message) =>
  numberLike(message).pipe(z.number().int(message).positive(message));

// Optional text that may be omitted, null or an empty string.
export const optionalText = (max, message) =>
  z
    .string({ error: message })
    .trim()
    .max(max, message)
    .nullish()
    .transform((value) => value || null);
