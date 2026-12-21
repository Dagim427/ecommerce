import { z } from "zod";
import { idParam, positiveId } from "./common.validator.js";

const quantityMessage = "Quantity must be a positive integer";

const quantity = z
  .number({ error: quantityMessage })
  .int(quantityMessage)
  .positive(quantityMessage)
  .max(2147483647, "Quantity is too large");

export const cartProductParam = idParam("productId", "Invalid product ID");

export const addCartItemSchema = z.object({
  product_id: positiveId("Valid product_id is required"),
  // Quantity is optional when adding. It defaults to 1.
  quantity: quantity.default(1),
});

export const changeCartQuantitySchema = z.object({
  quantity,
});
