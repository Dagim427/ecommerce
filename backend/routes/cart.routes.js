import express from "express";

import {
  getMyCart,
  addCartItem,
  changeCartQuantity,
  deleteCartItem,
} from "../controllers/cart.controller.js";

import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

router.use(protect);

router.get("/", getMyCart);
router.post("/", addCartItem);
router.put("/:productId", changeCartQuantity);
router.delete("/:productId", deleteCartItem);

export default router;
