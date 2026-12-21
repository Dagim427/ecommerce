import * as reviewService from "../services/review.service.js";
import { setPaginationHeaders } from "../utils/pagination.js";

export const getProductReviews = async (req, res) => {
  const { reviews, total, averageRating, pagination } =
    await reviewService.listProductReviews(
      req.params.productId,
      req.validatedQuery,
    );

  setPaginationHeaders(res, pagination, total);

  res.status(200).json({
    count: reviews.length,
    total,
    averageRating,
    reviews,
  });
};

export const addReview = async (req, res) => {
  const reviewId = await reviewService.addReview(
    req.user.id,
    req.params.productId,
    req.body ?? {},
  );

  res.status(201).json({
    message: "Review added successfully",
    reviewId,
  });
};

export const editReview = async (req, res) => {
  await reviewService.editReview(
    req.user.id,
    req.params.reviewId,
    req.body ?? {},
  );

  res.status(200).json({
    message: "Review updated successfully",
  });
};

export const removeReview = async (req, res) => {
  await reviewService.removeReview(req.user.id, req.params.reviewId);

  res.status(200).json({
    message: "Review deleted successfully",
  });
};
