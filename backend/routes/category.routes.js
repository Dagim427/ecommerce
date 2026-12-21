import express from "express";

import {
  getCategories,
  getSingleCategory,
  addCategory,
  editCategory,
  removeCategory,
} from "../controllers/category.controller.js";

import { protect, adminOnly } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  categoryIdParam,
  categoryBodySchema,
} from "../validators/category.validator.js";

const router = express.Router();

// Public routes
router.get("/", getCategories);
router.get("/:id", validate({ params: categoryIdParam }), getSingleCategory);

// Admin-only routes
router.post(
  "/",
  protect,
  adminOnly,
  validate({ body: categoryBodySchema }),
  addCategory,
);
router.put(
  "/:id",
  protect,
  adminOnly,
  validate({ params: categoryIdParam, body: categoryBodySchema }),
  editCategory,
);
router.delete(
  "/:id",
  protect,
  adminOnly,
  validate({ params: categoryIdParam }),
  removeCategory,
);

export default router;
