import {
  getAllOrders,
  countAllOrders,
  getAdminOrderById,
  updateOrderStatus,
  updatePaymentStatus,
} from "../models/order.model.js";
import { AppError } from "../utils/AppError.js";
import { parseId } from "../utils/parseId.js";
import { getPagination } from "../utils/pagination.js";
import { ORDER_TRANSITIONS } from "../utils/orderStatus.js";

// Orders of all customers. Pass { page, limit } to get one page.
export const listAllOrders = async (query) => {
  const pagination = getPagination(query);

  const [orders, total] = await Promise.all([
    getAllOrders(pagination),
    pagination ? countAllOrders() : null,
  ]);

  return { orders, total: total ?? orders.length, pagination };
};

// One order with its items and customer.
export const getOrderForAdmin = async (rawOrderId) => {
  const orderId = parseId(rawOrderId, "Invalid order ID");

  const order = await getAdminOrderById(orderId);

  if (!order) {
    throw new AppError("Order not found", 404);
  }

  return order;
};

// Change the delivery status. Only the moves in ORDER_TRANSITIONS are allowed.
export const changeOrderStatus = async (rawOrderId, status) => {
  const orderId = parseId(rawOrderId, "Invalid order ID");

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

// Mark an order as paid or unpaid.
export const changePaymentStatus = async (rawOrderId, paymentStatus) => {
  const orderId = parseId(rawOrderId, "Invalid order ID");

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
