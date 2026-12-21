import express from "express";

import {
  checkout,
  getMyOrders,
  getSingleOrder,
} from "../controllers/order.controller.js";

import { protect } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  orderIdParam,
  checkoutSchema,
} from "../validators/order.validator.js";

const router = express.Router();

router.use(protect);

router.post("/checkout", validate({ body: checkoutSchema }), checkout);
router.get("/", getMyOrders);
router.get("/:id", validate({ params: orderIdParam }), getSingleOrder);

export default router;
