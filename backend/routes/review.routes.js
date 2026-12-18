import express from "express";

import {
  getProductReviews,
  addReview,
  editReview,
  removeReview,
} from "../controllers/review.controller.js";

import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

// Public: view reviews
router.get("/product/:productId", getProductReviews);

// Logged-in customers: manage their own reviews
router.post("/product/:productId", protect, addReview);
router.put("/:reviewId", protect, editReview);
router.delete("/:reviewId", protect, removeReview);

export default router;
