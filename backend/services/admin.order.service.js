import {
  getAllOrders,
  countAllOrders,
  getAdminOrderById,
  updateOrderStatus,
  updatePaymentStatus,
} from "../models/order.model.js";
import { AppError } from "../utils/AppError.js";
import { getPagination } from "../utils/pagination.js";
import { ORDER_TRANSITIONS } from "../utils/orderStatus.js";

export const listAllOrders = async (query) => {
  const pagination = getPagination(query);

  const [orders, total] = await Promise.all([
    getAllOrders(pagination),
    pagination ? countAllOrders() : null,
  ]);

  return { orders, total: total ?? orders.length, pagination };
};

export const getOrderForAdmin = async (orderId) => {
  const order = await getAdminOrderById(orderId);

  if (!order) {
    throw new AppError("Order not found", 404);
  }

  return order;
};

export const changeOrderStatus = async (orderId, status) => {
  const { code, currentStatus } = await updateOrderStatus(orderId, status);

  if (code === "NOT_FOUND") {
    throw new AppError("Order not found", 404);
  }

  if (code === "INVALID_TRANSITION") {
    if (currentStatus === status) {
      throw new AppError(`Order is already ${status}`, 400);
    }

    const next = ORDER_TRANSITIONS[currentStatus];

    if (next.length === 0) {
      throw new AppError(`A ${currentStatus} order cannot be changed`, 400);
    }

    throw new AppError(
      `Cannot change an order from ${currentStatus} to ${status}. Allowed: ${next.join(", ")}`,
      400,
    );
  }
};

export const changePaymentStatus = async (orderId, paymentStatus) => {
  const code = await updatePaymentStatus(orderId, paymentStatus);

  if (code === "NOT_FOUND") {
    throw new AppError("Order not found", 404);
  }

  if (code === "CANCELLED") {
    throw new AppError(
      "Payment cannot be changed on a cancelled order",
      400,
    );
  }
};
