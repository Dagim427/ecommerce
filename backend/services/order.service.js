import {
  createOrder,
  getOrdersByUserId,
  countOrdersByUserId,
  getOrderById,
} from "../models/order.model.js";
import { AppError } from "../utils/AppError.js";
import { parseId } from "../utils/parseId.js";
import { getPagination } from "../utils/pagination.js";

// Turn the cart of a customer into an order.
export const placeOrder = async (userId, shippingAddress) => {
  if (typeof shippingAddress !== "string" || !shippingAddress.trim()) {
    throw new AppError("Shipping address is required", 400);
  }

  const address = shippingAddress.trim();

  if (address.length > 5000) {
    throw new AppError("Shipping address is too long", 400);
  }

  try {
    return await createOrder(userId, address);
  } catch (error) {
    // The order model reports these two problems with a message.
    if (
      error.message === "Your shopping cart is empty" ||
      error.message.startsWith("Not enough stock")
    ) {
      throw new AppError(error.message, 400);
    }

    throw error;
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

export const getMyOrder = async (userId, rawOrderId) => {
  const orderId = parseId(rawOrderId, "Invalid order ID");

  const order = await getOrderById(orderId, userId);

  if (!order) {
    throw new AppError("Order not found", 404);
  }

  return order;
};
