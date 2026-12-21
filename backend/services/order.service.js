import {
  createOrder,
  getOrdersByUserId,
  countOrdersByUserId,
  getOrderById,
} from "../models/order.model.js";
import { AppError } from "../utils/AppError.js";
import { getPagination } from "../utils/pagination.js";

// Turn the cart of a customer into an order.
export const placeOrder = async (userId, shippingAddress) => {
  try {
    return await createOrder(userId, shippingAddress);
  } catch (error) {
    // Two checkouts of the same products can block each other (deadlock).
    // MySQL cancels one of them completely, so it is safe to try once more.
    if (error.code !== "ER_LOCK_DEADLOCK") throw error;

    return createOrder(userId, shippingAddress);
  }
};

// A customer's orders. Pass { page, limit } to get one page.
export const listMyOrders = async (userId, query) => {
  const pagination = getPagination(query);

  const [orders, total] = await Promise.all([
    getOrdersByUserId(userId, pagination),
    pagination ? countOrdersByUserId(userId) : null,
  ]);

  return { orders, total: total ?? orders.length, pagination };
};

export const getMyOrder = async (userId, orderId) => {
  const order = await getOrderById(orderId, userId);

  if (!order) {
    throw new AppError("Order not found", 404);
  }

  return order;
};
