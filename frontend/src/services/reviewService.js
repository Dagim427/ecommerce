import api from "./api";
import { getList } from "./getList";

export const getReviews = async (productId) =>
  getList((await api.get(`/reviews/product/${productId}`)).data, "reviews");

export const createReview = (productId, review) =>
  api.post(`/reviews/product/${productId}`, review);

export const updateReview = (id, review) => api.put(`/reviews/${id}`, review);

export const deleteReview = (id) => api.delete(`/reviews/${id}`);
