import express from "express";

import {
  checkout,
  getMyOrders,
  getSingleOrder,
} from "../controllers/order.controller.js";

import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(protect);

router.post("/checkout", checkout);
router.get("/", getMyOrders);
router.get("/:id", getSingleOrder);

export default router;
