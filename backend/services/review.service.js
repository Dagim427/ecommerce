import { getProductById } from "../models/product.model.js";
import {
  getReviewsByProductId,
  hasPurchasedProduct,
  findUserReview,
  createReview,
  updateReview,
  deleteReview,
} from "../models/review.model.js";
import { AppError } from "../utils/AppError.js";
import { parseId } from "../utils/parseId.js";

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
export const listProductReviews = async (rawProductId) => {
  const productId = parseId(rawProductId, "Invalid product ID");

  await requireProduct(productId);

  const reviews = await getReviewsByProductId(productId);

  const averageRating = reviews.length
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
    : 0;

  return {
    count: reviews.length,
    averageRating: Number(averageRating.toFixed(1)),
    reviews,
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
