import db from "../config/database.js";

// Create an order using a database transaction
export const createOrder = async (userId, shippingAddress) => {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    // Get cart items and lock corresponding product rows
    const [cartItems] = await connection.execute(
      `SELECT
                ci.product_id,
                ci.quantity,
                p.name,
                p.price,
                p.stock
             FROM cart_items ci
             JOIN products p ON ci.product_id = p.id
             WHERE ci.user_id = ?
             FOR UPDATE`,
      [userId],
    );

    if (cartItems.length === 0) {
      throw new Error("Your shopping cart is empty");
    }

    let totalAmount = 0;

    for (const item of cartItems) {
      if (item.quantity > item.stock) {
        throw new Error(`Not enough stock for ${item.name}`);
      }

      totalAmount += Number(item.price) * item.quantity;
    }

    // Create order
    const [orderResult] = await connection.execute(
      `INSERT INTO orders
                (user_id, total_amount, shipping_address)
             VALUES (?, ?, ?)`,
      [userId, totalAmount, shippingAddress],
    );

    const orderId = orderResult.insertId;

    // Save individual order products
    for (const item of cartItems) {
      await connection.execute(
        `INSERT INTO order_items
                    (order_id, product_id, product_name, quantity, price)
                 VALUES (?, ?, ?, ?, ?)`,
        [orderId, item.product_id, item.name, item.quantity, item.price],
      );

      // Reduce product stock
      await connection.execute(
        `UPDATE products
                 SET stock = stock - ?
                 WHERE id = ? AND stock >= ?`,
        [item.quantity, item.product_id, item.quantity],
      );
    }

    // Clear customer's cart
    await connection.execute("DELETE FROM cart_items WHERE user_id = ?", [
      userId,
    ]);

    await connection.commit();

    return {
      orderId,
      totalAmount,
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

// Get all orders for a customer
export const getOrdersByUserId = async (userId) => {
  const [rows] = await db.execute(
    `SELECT *
         FROM orders
         WHERE user_id = ?
         ORDER BY created_at DESC`,
    [userId],
  );

  return rows;
};

// Get one order belonging to a customer
export const getOrderById = async (orderId, userId) => {
  const [orders] = await db.execute(
    `SELECT *
         FROM orders
         WHERE id = ? AND user_id = ?`,
    [orderId, userId],
  );

  if (orders.length === 0) {
    return null;
  }

  const [items] = await db.execute(
    `SELECT *
         FROM order_items
         WHERE order_id = ?`,
    [orderId],
  );

  return {
    ...orders[0],
    items,
  };
};
