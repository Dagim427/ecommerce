import { getProductById } from "../models/product.model.js";
import {
  getReviewsByProductId,
  getReviewStats,
  hasPurchasedProduct,
  findUserReview,
  createReview,
  updateReview,
  deleteReview,
} from "../models/review.model.js";
import { AppError } from "../utils/AppError.js";
import { parseId } from "../utils/parseId.js";
import { getPagination } from "../utils/pagination.js";

// Check the rating and the comment. Used when adding and editing.
const checkReviewInput = (rating, comment) => {
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new AppError("Rating must be an integer from 1 to 5", 400);
  }

  if (
    comment !== undefined &&
    comment !== null &&
    typeof comment !== "string"
  ) {
    throw new AppError("Comment must be text", 400);
  }

  if (typeof comment === "string" && comment.length > 5000) {
    throw new AppError("Comment must be 5000 characters or fewer", 400);
  }
};

const requireProduct = async (productId) => {
  const product = await getProductById(productId);

  if (!product) {
    throw new AppError("Product not found", 404);
  }
};

// Reviews of one product, with the average rating.
// The average counts ALL reviews, even when only one page is returned.
export const listProductReviews = async (rawProductId, query) => {
  const productId = parseId(rawProductId, "Invalid product ID");

  await requireProduct(productId);

  const pagination = getPagination(query);

  const [reviews, stats] = await Promise.all([
    getReviewsByProductId(productId, pagination),
    getReviewStats(productId),
  ]);

  return {
    reviews,
    total: stats.total,
    averageRating: Number(stats.average.toFixed(1)),
    pagination,
  };
};

// A customer can review a product only after it was delivered, one time.
export const addReview = async (
  userId,
  rawProductId,
  { rating, comment } = {},
) => {
  const productId = parseId(rawProductId, "Invalid product ID");

  checkReviewInput(rating, comment);

  await requireProduct(productId);

  const purchased = await hasPurchasedProduct(userId, productId);

  if (!purchased) {
    throw new AppError(
      "You can review a product only after it is delivered",
      403,
    );
  }

  const existingReview = await findUserReview(userId, productId);

  if (existingReview) {
    throw new AppError("You have already reviewed this product", 409);
  }

  try {
    return await createReview(
      userId,
      productId,
      rating,
      comment?.trim() || null,
    );
  } catch (error) {
    // Two requests arrived at the same moment.
    if (error.code === "ER_DUP_ENTRY") {
      throw new AppError("You have already reviewed this product", 409);
    }

    throw error;
  }
};

export const editReview = async (
  userId,
  rawReviewId,
  { rating, comment } = {},
) => {
  const reviewId = parseId(rawReviewId, "Invalid review ID");

  checkReviewInput(rating, comment);

  const updated = await updateReview(
    reviewId,
    userId,
    rating,
    typeof comment === "string" ? comment.trim() || null : null,
  );

  if (!updated) {
    throw new AppError("Review not found", 404);
  }
};

export const removeReview = async (userId, rawReviewId) => {
  const reviewId = parseId(rawReviewId, "Invalid review ID");

  const deleted = await deleteReview(reviewId, userId);

  if (!deleted) {
    throw new AppError("Review not found", 404);
  }
};
