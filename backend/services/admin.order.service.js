import {
  getAllOrders,
  getAdminOrderById,
  updateOrderStatus,
  updatePaymentStatus,
} from "../models/order.model.js";
import { AppError } from "../utils/AppError.js";
import { parseId } from "../utils/parseId.js";

// All orders of all customers.
export const listAllOrders = () => getAllOrders();

// One order with its items and customer.
export const getOrderForAdmin = async (rawOrderId) => {
  const orderId = parseId(rawOrderId, "Invalid order ID");

  const order = await getAdminOrderById(orderId);

  if (!order) {
    throw new AppError("Order not found", 404);
  }

  return order;
};

// Change the delivery status. The model returns a code for each problem.
export const changeOrderStatus = async (rawOrderId, status) => {
  const orderId = parseId(rawOrderId, "Invalid order ID");

  const result = await updateOrderStatus(orderId, status);

  if (result === "NOT_FOUND") {
    throw new AppError("Order not found", 404);
  }

  if (result === "ALREADY_CANCELLED") {
    throw new AppError("A cancelled order cannot be changed", 400);
  }

  if (result === "CANNOT_CANCEL") {
    throw new AppError(
      "Only pending or processing orders can be cancelled",
      400,
    );
  }
};

// Mark an order as paid or unpaid.
export const changePaymentStatus = async (rawOrderId, paymentStatus) => {
  const orderId = parseId(rawOrderId, "Invalid order ID");

  const found = await updatePaymentStatus(orderId, paymentStatus);

  if (!found) {
    throw new AppError("Order not found", 404);
  }
};
