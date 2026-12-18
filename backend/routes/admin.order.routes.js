import express from "express";

import {
  getAllCustomerOrders,
  getAdminSingleOrder,
  changeOrderStatus,
  changePaymentStatus,
} from "../controllers/admin.order.controller.js";

import { protect, adminOnly } from "../middleware/auth.middleware.js";

const router = express.Router();

// Every route requires an admin
router.use(protect, adminOnly);

router.get("/", getAllCustomerOrders);
router.get("/:id", getAdminSingleOrder);

router.patch("/:id/status", changeOrderStatus);
router.patch("/:id/payment", changePaymentStatus);

export default router;
