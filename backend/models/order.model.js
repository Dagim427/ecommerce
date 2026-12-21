import db from "../config/database.js";
import { AppError } from "../utils/AppError.js";
import { limitSql } from "../utils/pagination.js";
import { canMoveOrder } from "../utils/orderStatus.js";

export const createOrder = async (userId, shippingAddress) => {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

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
      throw new AppError("Your shopping cart is empty", 400);
    }

    const outOfStock = cartItems
      .filter((item) => item.quantity > item.stock)
      .map((item) => ({
        product_id: item.product_id,
        name: item.name,
        requested: item.quantity,
        available: item.stock,
      }));

    if (outOfStock.length > 0) {
      const names = outOfStock.map((item) => item.name).join(", ");

      throw new AppError(`Not enough stock for ${names}`, 400, { outOfStock });
    }

    let totalCents = 0;

    for (const item of cartItems) {
      totalCents += Math.round(Number(item.price) * 100) * item.quantity;
    }

    const totalAmount = totalCents / 100;

    const [orderResult] = await connection.execute(
      `INSERT INTO orders
                (user_id, total_amount, shipping_address)
             VALUES (?, ?, ?)`,
      [userId, totalAmount, shippingAddress],
    );

    const orderId = orderResult.insertId;

    for (const item of cartItems) {
      await connection.execute(
        `INSERT INTO order_items
                    (order_id, product_id, product_name, quantity, price)
                 VALUES (?, ?, ?, ?, ?)`,
        [orderId, item.product_id, item.name, item.quantity, item.price],
      );

      await connection.execute(
        `UPDATE products
                 SET stock = stock - ?
                 WHERE id = ? AND stock >= ?`,
        [item.quantity, item.product_id, item.quantity],
      );
    }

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

export const getOrdersByUserId = async (userId, pagination = null) => {
  const [rows] = await db.execute(
    `SELECT *
         FROM orders
         WHERE user_id = ?
         ORDER BY created_at DESC, id DESC${limitSql(pagination)}`,
    [userId],
  );

  return rows;
};

export const countOrdersByUserId = async (userId) => {
  const [rows] = await db.execute(
    "SELECT COUNT(*) AS total FROM orders WHERE user_id = ?",
    [userId],
  );

  return rows[0].total;
};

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

export const getAllOrders = async (pagination = null) => {
  const [rows] = await db.execute(
    `SELECT
            orders.*,
            users.name AS customer_name,
            users.email AS customer_email
         FROM orders
         JOIN users ON orders.user_id = users.id
         ORDER BY orders.created_at DESC, orders.id DESC${limitSql(pagination)}`,
  );

  return rows;
};

export const countAllOrders = async () => {
  const [rows] = await db.execute("SELECT COUNT(*) AS total FROM orders");

  return rows[0].total;
};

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

export const updateOrderStatus = async (
  orderId,
  status,
  { userId = null, onlyFrom = null } = {},
) => {
  const connection = await db.getConnection();

  try {
    await connection.beginTransaction();

    const [orders] = await connection.execute(
      `SELECT status
             FROM orders
             WHERE id = ?${userId === null ? "" : " AND user_id = ?"}
             FOR UPDATE`,
      userId === null ? [orderId] : [orderId, userId],
    );

    if (orders.length === 0) {
      await connection.rollback();
      return { code: "NOT_FOUND" };
    }

    const currentStatus = orders[0].status;

    if (
      (onlyFrom && !onlyFrom.includes(currentStatus)) ||
      !canMoveOrder(currentStatus, status)
    ) {
      await connection.rollback();
      return { code: "INVALID_TRANSITION", currentStatus };
    }

    if (status === "cancelled") {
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

    return { code: "SUCCESS", currentStatus };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

export const updatePaymentStatus = async (orderId, paymentStatus) => {
  const [result] = await db.execute(
    `UPDATE orders
         SET payment_status = ?
         WHERE id = ? AND status <> 'cancelled'`,
    [paymentStatus, orderId],
  );

  if (result.affectedRows > 0) {
    return "SUCCESS";
  }

  const [rows] = await db.execute(
    "SELECT status, payment_status FROM orders WHERE id = ?",
    [orderId],
  );

  if (rows.length === 0) return "NOT_FOUND";
  if (rows[0].status === "cancelled") return "CANCELLED";

  return "SUCCESS";
};
