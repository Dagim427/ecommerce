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

const router = express.Router();

// Public routes
router.get("/", getProducts);
router.get("/:id", getSingleProduct);

// Admin-only routes
router.post(
  "/upload",  protect,  adminOnly,  handleProductImageUpload,  uploadProductImage,
);
router.post("/", protect, adminOnly, addProduct);

router.put("/:id", protect, adminOnly, editProduct);

router.delete("/:id", protect, adminOnly, removeProduct);

export default router;
