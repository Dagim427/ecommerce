import { z } from "zod";
import { idParam } from "./common.validator.js";

// These values must match the ENUMs in database/schema.sql
export const ORDER_STATUSES = [
  "pending",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

export const PAYMENT_STATUSES = ["unpaid", "paid"];

export const adminOrderIdParam = idParam("id", "Invalid order ID");

export const changeOrderStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES, {
    error: `Status must be one of: ${ORDER_STATUSES.join(", ")}`,
  }),
});

export const changePaymentStatusSchema = z.object({
  payment_status: z.enum(PAYMENT_STATUSES, {
    error: `Payment status must be one of: ${PAYMENT_STATUSES.join(", ")}`,
  }),
});
