import { AppError } from "./AppError.js";

// Turn a value from the URL into a positive whole number.
// Throws a 400 error with the given message when it is not valid.
export const parseId = (value, message) => {
  const id = Number(value);

  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(message, 400);
  }

  return id;
};
