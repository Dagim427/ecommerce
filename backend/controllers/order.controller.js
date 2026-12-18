import {
  createOrder,
  getOrdersByUserId,
  getOrderById,
} from "../models/order.model.js";

// Checkout
export const checkout = async (req, res) => {
  try {
    const { shipping_address } = req.body;

    if (typeof shipping_address !== "string" || !shipping_address.trim()) {
      return res.status(400).json({
        message: "Shipping address is required",
      });
    }

    if (shipping_address.trim().length > 5000) {
      return res.status(400).json({
        message: "Shipping address is too long",
      });
    }

    const order = await createOrder(req.user.id, shipping_address.trim());

    res.status(201).json({
      message: "Order placed successfully",
      order,
    });
  } catch (error) {
    if (
      error.message === "Your shopping cart is empty" ||
      error.message.startsWith("Not enough stock")
    ) {
      return res.status(400).json({
        message: error.message,
      });
    }

    console.error("Checkout error:", error);

    res.status(500).json({
      message: "Checkout failed",
    });
  }
};

// View customer's orders
export const getMyOrders = async (req, res) => {
  try {
    const orders = await getOrdersByUserId(req.user.id);

    res.status(200).json(orders);
  } catch (error) {
    res.status(500).json({
      message: "Failed to get orders",
    });
  }
};

// View one order
export const getSingleOrder = async (req, res) => {
  try {
    const orderId = Number(req.params.id);

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        message: "Invalid order ID",
      });
    }

    const order = await getOrderById(orderId, req.user.id);

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    res.status(200).json(order);
  } catch (error) {
    res.status(500).json({
      message: "Failed to get order",
    });
  }
};
