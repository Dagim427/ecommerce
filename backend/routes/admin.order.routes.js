import express from "express";

import {
  getAllCustomerOrders,
  getAdminSingleOrder,
  changeOrderStatus,
  changePaymentStatus,
} from "../controllers/admin.order.controller.js";

import { protect, adminOnly } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  adminOrderIdParam,
  changeOrderStatusSchema,
  changePaymentStatusSchema,
} from "../validators/admin.order.validator.js";
import { paginationQuery } from "../validators/pagination.validator.js";

const router = express.Router();

// Every route requires an admin
router.use(protect, adminOnly);

router.get(
  "/",
  validate({ query: paginationQuery }),
  getAllCustomerOrders,
);
router.get(
  "/:id",
  validate({ params: adminOrderIdParam }),
  getAdminSingleOrder,
);

router.patch(
  "/:id/status",
  validate({ params: adminOrderIdParam, body: changeOrderStatusSchema }),
  changeOrderStatus,
);
router.patch(
  "/:id/payment",
  validate({ params: adminOrderIdParam, body: changePaymentStatusSchema }),
  changePaymentStatus,
);

export default router;
