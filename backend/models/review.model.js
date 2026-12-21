import db from "../config/database.js";
import { limitSql } from "../utils/pagination.js";

export const getReviewsByProductId = async (productId, pagination = null) => {
  const [rows] = await db.execute(
    `SELECT
            reviews.id,
            reviews.product_id,
            reviews.user_id,
            reviews.rating,
            reviews.comment,
            reviews.created_at,
            reviews.updated_at,
            users.name AS customer_name
         FROM reviews
         JOIN users ON reviews.user_id = users.id
         WHERE reviews.product_id = ?
         ORDER BY reviews.created_at DESC, reviews.id DESC${limitSql(pagination)}`,
    [productId],
  );

  return rows;
};

export const getReviewStats = async (productId) => {
  const [rows] = await db.execute(
    `SELECT COUNT(*) AS total, COALESCE(AVG(rating), 0) AS average
         FROM reviews
         WHERE product_id = ?`,
    [productId],
  );

  return {
    total: Number(rows[0].total),
    average: Number(rows[0].average),
  };
};

export const hasPurchasedProduct = async (userId, productId) => {
  const [rows] = await db.execute(
    `SELECT oi.id
         FROM order_items oi
         JOIN orders o ON oi.order_id = o.id
         WHERE o.user_id = ?
           AND oi.product_id = ?
           AND o.status = 'delivered'
         LIMIT 1`,
    [userId, productId],
  );

  return rows.length > 0;
};

export const findUserReview = async (userId, productId) => {
  const [rows] = await db.execute(
    `SELECT * FROM reviews
         WHERE user_id = ? AND product_id = ?`,
    [userId, productId],
  );

  return rows[0];
};

export const createReview = async (userId, productId, rating, comment) => {
  const [result] = await db.execute(
    `INSERT INTO reviews
            (user_id, product_id, rating, comment)
         VALUES (?, ?, ?, ?)`,
    [userId, productId, rating, comment],
  );

  return result.insertId;
};

export const updateReview = async (reviewId, userId, rating, comment) => {
  const [result] = await db.execute(
    `UPDATE reviews
         SET rating = ?, comment = ?
         WHERE id = ? AND user_id = ?`,
    [rating, comment, reviewId, userId],
  );

  return result.affectedRows;
};

export const deleteReview = async (reviewId, userId) => {
  const [result] = await db.execute(
    `DELETE FROM reviews
         WHERE id = ? AND user_id = ?`,
    [reviewId, userId],
  );

  return result.affectedRows;
};
