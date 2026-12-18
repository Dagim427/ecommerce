import db from "../config/database.js";

import {
  getReviewsByProductId,
  hasPurchasedProduct,
  findUserReview,
  createReview,
  updateReview,
  deleteReview,
} from "../models/review.model.js";

// View product reviews (public)
export const getProductReviews = async (req, res) => {
  try {
    const productId = Number(req.params.productId);

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    const [products] = await db.execute(
      "SELECT id FROM products WHERE id = ?",
      [productId],
    );

    if (products.length === 0) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    const reviews = await getReviewsByProductId(productId);

    const averageRating = reviews.length
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
      : 0;

    res.status(200).json({
      count: reviews.length,
      averageRating: Number(averageRating.toFixed(1)),
      reviews,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to get product reviews",
    });
  }
};

// Add product review
export const addReview = async (req, res) => {
  try {
    const productId = Number(req.params.productId);
    const { rating, comment } = req.body;

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({
        message: "Rating must be an integer from 1 to 5",
      });
    }

    if (
      comment !== undefined &&
      comment !== null &&
      typeof comment !== "string"
    ) {
      return res.status(400).json({
        message: "Comment must be text",
      });
    }

    if (typeof comment === "string" && comment.length > 5000) {
      return res.status(400).json({
        message: "Comment must be 5000 characters or fewer",
      });
    }

    const [products] = await db.execute(
      "SELECT id FROM products WHERE id = ?",
      [productId],
    );

    if (products.length === 0) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    const purchased = await hasPurchasedProduct(req.user.id, productId);

    if (!purchased) {
      return res.status(403).json({
        message: "You can review a product only after it is delivered",
      });
    }

    const existingReview = await findUserReview(req.user.id, productId);

    if (existingReview) {
      return res.status(409).json({
        message: "You have already reviewed this product",
      });
    }

    const reviewId = await createReview(
      req.user.id,
      productId,
      rating,
      comment?.trim() || null,
    );

    res.status(201).json({
      message: "Review added successfully",
      reviewId,
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        message: "You have already reviewed this product",
      });
    }

    console.error(error);

    res.status(500).json({
      message: "Failed to add review",
    });
  }
};

// Update your own review
export const editReview = async (req, res) => {
  try {
    const reviewId = Number(req.params.reviewId);
    const { rating, comment } = req.body;

    if (!Number.isInteger(reviewId) || reviewId <= 0) {
      return res.status(400).json({
        message: "Invalid review ID",
      });
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({
        message: "Rating must be an integer from 1 to 5",
      });
    }

    if (
      comment !== undefined &&
      comment !== null &&
      typeof comment !== "string"
    ) {
      return res.status(400).json({
        message: "Comment must be text",
      });
    }

    if (typeof comment === "string" && comment.length > 5000) {
      return res.status(400).json({
        message: "Comment must be 5000 characters or fewer",
      });
    }

    const updated = await updateReview(
      reviewId,
      req.user.id,
      rating,
      typeof comment === "string" ? comment.trim() || null : null,
    );

    if (!updated) {
      return res.status(404).json({
        message: "Review not found",
      });
    }

    res.status(200).json({
      message: "Review updated successfully",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to update review",
    });
  }
};

// Delete your own review
export const removeReview = async (req, res) => {
  try {
    const reviewId = Number(req.params.reviewId);

    if (!Number.isInteger(reviewId) || reviewId <= 0) {
      return res.status(400).json({
        message: "Invalid review ID",
      });
    }

    const deleted = await deleteReview(reviewId, req.user.id);

    if (!deleted) {
      return res.status(404).json({
        message: "Review not found",
      });
    }

    res.status(200).json({
      message: "Review deleted successfully",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to delete review",
    });
  }
};
