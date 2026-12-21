import { z } from "zod";
import { idParam } from "./common.validator.js";
import { ORDER_STATUSES, PAYMENT_STATUSES } from "../utils/orderStatus.js";

export { ORDER_STATUSES, PAYMENT_STATUSES };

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
