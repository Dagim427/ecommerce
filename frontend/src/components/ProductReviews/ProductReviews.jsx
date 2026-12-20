import { useEffect, useState } from "react";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

import styles from "./ProductReviews.module.css";

function ProductReviews({ productId }) {
  const { user, isAuthenticated } = useAuth();

  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Change this number to load the reviews again.
  const [reloadKey, setReloadKey] = useState(0);
  const reload = () => setReloadKey((key) => key + 1);

  useEffect(() => {
    let ignore = false;

    const loadReviews = async () => {
      try {
        const response = await api.get(`/reviews/product/${productId}`);

        const reviewList = Array.isArray(response.data)
          ? response.data
          : response.data.reviews;

        if (!Array.isArray(reviewList)) {
          throw new Error("Unexpected reviews API response.");
        }

        if (!ignore) {
          setReviews(reviewList);
          setError("");
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Could not load reviews.",
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadReviews();

    return () => {
      ignore = true;
    };
  }, [productId, reloadKey]);

  // Find the current user's review, if one exists.
  const myReview = reviews.find(
    (review) => Number(review.user_id) === Number(user?.id),
  );

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (
      !Number.isInteger(Number(rating)) ||
      Number(rating) < 1 ||
      Number(rating) > 5
    ) {
      setError("Please select a rating from 1 to 5.");
      return;
    }

    if (comment.length > 5000) {
      setError("Your review must be 5000 characters or fewer.");
      return;
    }

    try {
      setSubmitting(true);

      const reviewData = {
        rating: Number(rating),
        comment: comment.trim(),
      };

      if (editingId) {
        await api.put(`/reviews/${editingId}`, reviewData);

        setMessage("Your review was updated.");
      } else {
        await api.post(`/reviews/product/${productId}`, reviewData);

        setMessage("Your review was submitted.");
      }

      setEditingId(null);
      setRating(5);
      setComment("");

      reload();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save your review.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (review) => {
    setEditingId(review.id);
    setRating(review.rating);
    setComment(review.comment || "");
    setError("");
    setMessage("");
  };

  const handleDelete = async (reviewId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete your review?",
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      await api.delete(`/reviews/${reviewId}`);

      setEditingId(null);
      setRating(5);
      setComment("");

      setMessage("Your review was deleted.");

      reload();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete your review.");
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setRating(5);
    setComment("");
    setError("");
  };

  return (
    <section className={styles.reviews}>
      <h2>Customer Reviews</h2>

      {loading ? (
        <p>Loading reviews...</p>
      ) : (
        <>
          {error && <p className={styles.error}>{error}</p>}

          {message && <p className={styles.success}>{message}</p>}

          <div className={styles.reviewList}>
            {reviews.length === 0 ? (
              <p>No reviews yet. Be the first to review!</p>
            ) : (
              reviews.map((review) => (
                <article key={review.id} className={styles.reviewCard}>
                  <div className={styles.reviewHeader}>
                    <strong>{review.user_name || "Customer"}</strong>

                    <span className={styles.stars}>
                      {"★".repeat(Number(review.rating))}
                      {"☆".repeat(5 - Number(review.rating))}
                    </span>
                  </div>

                  <p className={styles.comment}>
                    {review.comment || "No written comment."}
                  </p>

                  <small>
                    {new Date(review.created_at).toLocaleDateString()}
                  </small>

                  {isAuthenticated &&
                    Number(review.user_id) === Number(user?.id) && (
                      <div className={styles.actions}>
                        <button
                          type="button"
                          onClick={() => handleEdit(review)}
                        >
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(review.id)}
                        >
                          Delete
                        </button>
                      </div>
                    )}
                </article>
              ))
            )}
          </div>

          {isAuthenticated && !myReview && (
            <form className={styles.reviewForm} onSubmit={handleSubmit}>
              <h3>Write a Review</h3>

              <label htmlFor="rating">Your Rating</label>

              <select
                id="rating"
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
              >
                <option value={5}>5 - Excellent</option>
                <option value={4}>4 - Very Good</option>
                <option value={3}>3 - Good</option>
                <option value={2}>2 - Fair</option>
                <option value={1}>1 - Poor</option>
              </select>

              <label htmlFor="reviewComment">Your Comment</label>

              <textarea
                id="reviewComment"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience..."
                rows={5}
                maxLength={5000}
              />

              <button type="submit" disabled={submitting}>
                {submitting ? "Submitting..." : "Submit Review"}
              </button>
            </form>
          )}

          {isAuthenticated && myReview && !editingId && (
            <p className={styles.notice}>
              You have already reviewed this product.
            </p>
          )}

          {editingId && (
            <form className={styles.reviewForm} onSubmit={handleSubmit}>
              <h3>Edit Your Review</h3>

              <label htmlFor="editRating">Your Rating</label>

              <select
                id="editRating"
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
              >
                <option value={5}>5 - Excellent</option>
                <option value={4}>4 - Very Good</option>
                <option value={3}>3 - Good</option>
                <option value={2}>2 - Fair</option>
                <option value={1}>1 - Poor</option>
              </select>

              <label htmlFor="editComment">Your Comment</label>

              <textarea
                id="editComment"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                rows={5}
                maxLength={5000}
              />

              <button type="submit" disabled={submitting}>
                {submitting ? "Saving..." : "Save Changes"}
              </button>

              <button
                type="button"
                className={styles.cancelButton}
                onClick={cancelEdit}
              >
                Cancel
              </button>
            </form>
          )}

          {!isAuthenticated && (
            <p className={styles.notice}>Log in to write a review.</p>
          )}
        </>
      )}
    </section>
  );
}

export default ProductReviews;
