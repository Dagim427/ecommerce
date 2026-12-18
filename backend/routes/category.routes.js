import express from "express";

import {
  getCategories,
  getSingleCategory,
  addCategory,
  editCategory,
  removeCategory,
} from "../controllers/category.controller.js";

import { protect, adminOnly } from "../middleware/auth.middleware.js";

const router = express.Router();

// Public routes
router.get("/", getCategories);
router.get("/:id", getSingleCategory);

// Admin-only routes
router.post("/", protect, adminOnly, addCategory);
router.put("/:id", protect, adminOnly, editCategory);
router.delete("/:id", protect, adminOnly, removeCategory);

export default router;
