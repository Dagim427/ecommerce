import express from "express";

import {
  getProducts,
  getSingleProduct,
  addProduct,
  editProduct,
  removeProduct,
  uploadProductImage,
} from "../controllers/product.controller.js";

import { protect, adminOnly } from "../middleware/auth.middleware.js";
import { handleProductImageUpload } from "../middleware/upload.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  productIdParam,
  productBodySchema,
} from "../validators/product.validator.js";
import { paginationQuery } from "../validators/pagination.validator.js";

const router = express.Router();

// Public routes
router.get("/", validate({ query: paginationQuery }), getProducts);
router.get("/:id", validate({ params: productIdParam }), getSingleProduct);

// Admin-only routes
router.post(
  "/upload",
  protect,
  adminOnly,
  handleProductImageUpload,
  uploadProductImage,
);
router.post(
  "/",
  protect,
  adminOnly,
  validate({ body: productBodySchema }),
  addProduct,
);

router.put(
  "/:id",
  protect,
  adminOnly,
  validate({ params: productIdParam, body: productBodySchema }),
  editProduct,
);

router.delete(
  "/:id",
  protect,
  adminOnly,
  validate({ params: productIdParam }),
  removeProduct,
);

export default router;
