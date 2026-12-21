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
import { getPagination } from "../utils/pagination.js";

const requireProduct = async (productId) => {
  const product = await getProductById(productId);

  if (!product) {
    throw new AppError("Product not found", 404);
  }
};

// Reviews of one product, with the average rating.
// The average counts ALL reviews, even when only one page is returned.
export const listProductReviews = async (productId, query) => {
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
export const addReview = async (userId, productId, { rating, comment }) => {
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
    return await createReview(userId, productId, rating, comment);
  } catch (error) {
    // Two requests arrived at the same moment.
    if (error.code === "ER_DUP_ENTRY") {
      throw new AppError("You have already reviewed this product", 409);
    }

    throw error;
  }
};

export const editReview = async (userId, reviewId, { rating, comment }) => {
  const updated = await updateReview(reviewId, userId, rating, comment);

  if (!updated) {
    throw new AppError("Review not found", 404);
  }
};

export const removeReview = async (userId, reviewId) => {
  const deleted = await deleteReview(reviewId, userId);

  if (!deleted) {
    throw new AppError("Review not found", 404);
  }
};
