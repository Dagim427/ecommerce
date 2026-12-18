import {
  getAllOrders,
  getAdminOrderById,
  updateOrderStatus,
  updatePaymentStatus,
} from "../models/order.model.js";

// Get all orders
export const getAllCustomerOrders = async (req, res) => {
  try {
    const orders = await getAllOrders();

    res.status(200).json({
      count: orders.length,
      orders,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to get customer orders",
    });
  }
};

// Get one order
export const getAdminSingleOrder = async (req, res) => {
  try {
    const orderId = Number(req.params.id);

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        message: "Invalid order ID",
      });
    }

    const order = await getAdminOrderById(orderId);

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    res.status(200).json(order);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to get order",
    });
  }
};

// Change order status
export const changeOrderStatus = async (req, res) => {
  try {
    const orderId = Number(req.params.id);
    const { status } = req.body;

    const allowedStatuses = [
      "pending",
      "processing",
      "shipped",
      "delivered",
      "cancelled",
    ];

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        message: "Invalid order ID",
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid order status",
      });
    }

    const result = await updateOrderStatus(orderId, status);

    if (result === "NOT_FOUND") {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    if (result === "ALREADY_CANCELLED") {
      return res.status(400).json({
        message: "This order has already been cancelled",
      });
    }

    if (result === "CANNOT_CANCEL") {
      return res.status(400).json({
        message: "Only pending or processing orders can be cancelled",
      });
    }

    res.status(200).json({
      message: "Order status updated successfully",
      status,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to update order status",
    });
  }
};

// Change payment status
export const changePaymentStatus = async (req, res) => {
  try {
    const orderId = Number(req.params.id);
    const { payment_status } = req.body;

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        message: "Invalid order ID",
      });
    }

    const allowedPayments = ["unpaid", "paid"];

    if (!allowedPayments.includes(payment_status)) {
      return res.status(400).json({
        message: "Invalid payment status",
      });
    }

    const updated = await updatePaymentStatus(orderId, payment_status);

    if (!updated) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    res.status(200).json({
      message: "Payment status updated successfully",
      payment_status,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to update payment status",
    });
  }
};
