import express from "express";

import {
  getProductReviews,
  addReview,
  editReview,
  removeReview,
} from "../controllers/review.controller.js";

import { protect } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  reviewProductParam,
  reviewIdParam,
  reviewBodySchema,
} from "../validators/review.validator.js";
import { paginationQuery } from "../validators/pagination.validator.js";

const router = express.Router();

// Public: view reviews
router.get(
  "/product/:productId",
  validate({ params: reviewProductParam, query: paginationQuery }),
  getProductReviews,
);

// Logged-in customers: manage their own reviews
router.post(
  "/product/:productId",
  protect,
  validate({ params: reviewProductParam, body: reviewBodySchema }),
  addReview,
);
router.put(
  "/:reviewId",
  protect,
  validate({ params: reviewIdParam, body: reviewBodySchema }),
  editReview,
);
router.delete(
  "/:reviewId",
  protect,
  validate({ params: reviewIdParam }),
  removeReview,
);

export default router;
