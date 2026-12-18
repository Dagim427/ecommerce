import db from "../config/database.js";

// Get all items in a user's cart
export const getCartByUserId = async (userId) => {
  const [rows] = await db.execute(
    `SELECT
            cart_items.id,
            cart_items.product_id,
            products.name,
            products.price,
            products.image_url,
            products.stock,
            cart_items.quantity,
            (products.price * cart_items.quantity) AS subtotal
         FROM cart_items
         JOIN products
            ON cart_items.product_id = products.id
         WHERE cart_items.user_id = ?
         ORDER BY cart_items.id DESC`,
    [userId],
  );

  return rows;
};

// Find one cart item
export const findCartItem = async (userId, productId) => {
  const [rows] = await db.execute(
    `SELECT * FROM cart_items
         WHERE user_id = ? AND product_id = ?`,
    [userId, productId],
  );

  return rows[0];
};

// Add product to cart
export const addToCart = async (userId, productId, quantity) => {
  const [result] = await db.execute(
    `INSERT INTO cart_items (user_id, product_id, quantity)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE quantity = quantity + VALUES(quantity)`,
    [userId, productId, quantity],
  );

  return result;
};

// Update quantity
export const updateCartQuantity = async (userId, productId, quantity) => {
  const [result] = await db.execute(
    `UPDATE cart_items
         SET quantity = ?
         WHERE user_id = ? AND product_id = ?`,
    [quantity, userId, productId],
  );

  return result.affectedRows;
};

// Remove product from cart
export const removeFromCart = async (userId, productId) => {
  const [result] = await db.execute(
    `DELETE FROM cart_items
         WHERE user_id = ? AND product_id = ?`,
    [userId, productId],
  );

  return result.affectedRows;
};
