import { z } from "zod";

export const idParam = (name, message) =>
  z.object({
    [name]: z
      .string({ error: message })
      .regex(/^\d+$/, message)
      .transform(Number)
      .refine((id) => Number.isSafeInteger(id) && id > 0, message),
  });

export const numberLike = (message) =>
  z.preprocess(
    (value) =>
      typeof value === "string" && value.trim() !== "" ? Number(value) : value,
    z.number({ error: message }).finite(message),
  );

export const positiveId = (message) =>
  numberLike(message).pipe(z.number().int(message).positive(message));

export const optionalText = (max, message) =>
  z
    .string({ error: message })
    .trim()
    .max(max, message)
    .nullish()
    .transform((value) => value || null);
