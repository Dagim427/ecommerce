import { z } from "zod";
import { idParam } from "./common.validator.js";

export const orderIdParam = idParam("id", "Invalid order ID");

export const checkoutSchema = z.object({
  shipping_address: z
    .string({ error: "Shipping address is required" })
    .trim()
    .min(1, "Shipping address is required")
    .max(5000, "Shipping address is too long"),
});
