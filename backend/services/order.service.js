import {
  createOrder,
  getOrdersByUserId,
  countOrdersByUserId,
  getOrderById,
  updateOrderStatus,
} from "../models/order.model.js";
import { AppError } from "../utils/AppError.js";
import { getPagination } from "../utils/pagination.js";
import { CUSTOMER_CANCELLABLE } from "../utils/orderStatus.js";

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

// A customer cancels their own order. This only works while the order is
// still pending. The stock goes back to the products in the same transaction.
export const cancelMyOrder = async (userId, orderId) => {
  const options = { userId, onlyFrom: CUSTOMER_CANCELLABLE };

  let result;

  try {
    result = await updateOrderStatus(orderId, "cancelled", options);
  } catch (error) {
    // Same safe retry as checkout: MySQL cancelled one of two blocked requests.
    if (error.code !== "ER_LOCK_DEADLOCK") throw error;

    result = await updateOrderStatus(orderId, "cancelled", options);
  }

  // An order of another customer is also "not found", so nobody can find out
  // which order numbers exist.
  if (result.code === "NOT_FOUND") {
    throw new AppError("Order not found", 404);
  }

  if (result.code === "INVALID_TRANSITION") {
    if (result.currentStatus === "cancelled") {
      throw new AppError("This order is already cancelled", 400);
    }

    throw new AppError(
      `An order that is ${result.currentStatus} can no longer be cancelled. Please contact the store.`,
      400,
    );
  }
};
