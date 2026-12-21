import express from "express";

import {
  checkout,
  getMyOrders,
  getSingleOrder,
  cancelOrder,
} from "../controllers/order.controller.js";

import { protect } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  orderIdParam,
  checkoutSchema,
} from "../validators/order.validator.js";
import { paginationQuery } from "../validators/pagination.validator.js";

const router = express.Router();

router.use(protect);

router.post("/checkout", validate({ body: checkoutSchema }), checkout);
router.get("/", validate({ query: paginationQuery }), getMyOrders);
router.get("/:id", validate({ params: orderIdParam }), getSingleOrder);
router.patch("/:id/cancel", validate({ params: orderIdParam }), cancelOrder);

export default router;
