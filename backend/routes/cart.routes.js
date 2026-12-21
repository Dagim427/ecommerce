import express from "express";

import {
  getMyCart,
  addCartItem,
  changeCartQuantity,
  deleteCartItem,
} from "../controllers/cart.controller.js";

import { protect } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  cartProductParam,
  addCartItemSchema,
  changeCartQuantitySchema,
} from "../validators/cart.validator.js";

const router = express.Router();

router.use(protect);

router.get("/", getMyCart);
router.post("/", validate({ body: addCartItemSchema }), addCartItem);
router.put(
  "/:productId",
  validate({ params: cartProductParam, body: changeCartQuantitySchema }),
  changeCartQuantity,
);
router.delete(
  "/:productId",
  validate({ params: cartProductParam }),
  deleteCartItem,
);

export default router;
