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

export const placeOrder = async (userId, shippingAddress) => {
  try {
    return await createOrder(userId, shippingAddress);
  } catch (error) {
    if (error.code !== "ER_LOCK_DEADLOCK") throw error;

    return createOrder(userId, shippingAddress);
  }
};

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

export const cancelMyOrder = async (userId, orderId) => {
  const options = { userId, onlyFrom: CUSTOMER_CANCELLABLE };

  let result;

  try {
    result = await updateOrderStatus(orderId, "cancelled", options);
  } catch (error) {
    if (error.code !== "ER_LOCK_DEADLOCK") throw error;

    result = await updateOrderStatus(orderId, "cancelled", options);
  }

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
