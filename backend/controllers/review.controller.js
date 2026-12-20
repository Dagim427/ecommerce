import * as reviewService from "../services/review.service.js";

// View product reviews (public)
export const getProductReviews = async (req, res) => {
  const result = await reviewService.listProductReviews(req.params.productId);

  res.status(200).json(result);
};

// Add product review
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

// Update your own review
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

// Delete your own review
export const removeReview = async (req, res) => {
  await reviewService.removeReview(req.user.id, req.params.reviewId);

  res.status(200).json({
    message: "Review deleted successfully",
  });
};
