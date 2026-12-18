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

// Get all customer orders (admin)
export const getAllOrders = async () => {
  const [rows] = await db.execute(
    `SELECT
            orders.*,
            users.name AS customer_name,
            users.email AS customer_email
         FROM orders
         JOIN users ON orders.user_id = users.id
         ORDER BY orders.created_at DESC`,
  );

  return rows;
};

// Get any customer's order (admin)
export const getAdminOrderById = async (orderId) => {
  const [orders] = await db.execute(
    `SELECT
            orders.*,
            users.name AS customer_name,
            users.email AS customer_email
         FROM orders
         JOIN users ON orders.user_id = users.id
         WHERE orders.id = ?`,
    [orderId],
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

// Update order status
export const updateOrderStatus = async (orderId, status) => {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    const [orders] = await connection.execute(
      `SELECT status
             FROM orders
             WHERE id = ?
             FOR UPDATE`,
      [orderId],
    );

    if (orders.length === 0) {
      await connection.rollback();
      return "NOT_FOUND";
    }

    const currentStatus = orders[0].status;

    if (currentStatus === "cancelled") {
      await connection.rollback();
      return "ALREADY_CANCELLED";
    }

    // Restore stock when an order is cancelled
    if (status === "cancelled") {
      if (currentStatus !== "pending" && currentStatus !== "processing") {
        await connection.rollback();
        return "CANNOT_CANCEL";
      }

      const [items] = await connection.execute(
        `SELECT product_id, quantity
                 FROM order_items
                 WHERE order_id = ?`,
        [orderId],
      );

      for (const item of items) {
        if (item.product_id !== null) {
          await connection.execute(
            `UPDATE products
                         SET stock = stock + ?
                         WHERE id = ?`,
            [item.quantity, item.product_id],
          );
        }
      }
    }

    await connection.execute(
      `UPDATE orders
             SET status = ?
             WHERE id = ?`,
      [status, orderId],
    );

    await connection.commit();

    return "SUCCESS";
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

// Update payment status
export const updatePaymentStatus = async (orderId, paymentStatus) => {
  const [result] = await db.execute(
    `UPDATE orders
         SET payment_status = ?
         WHERE id = ?`,
    [paymentStatus, orderId],
  );

  if (result.affectedRows > 0) {
    return true;
  }

  const [rows] = await db.execute("SELECT id FROM orders WHERE id = ?", [
    orderId,
  ]);

  return rows.length > 0;
};
