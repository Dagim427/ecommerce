import * as adminOrderService from "../services/admin.order.service.js";
import { setPaginationHeaders } from "../utils/pagination.js";

// Get all orders
export const getAllCustomerOrders = async (req, res) => {
  const { orders, total, pagination } = await adminOrderService.listAllOrders(
    req.validatedQuery,
  );

  setPaginationHeaders(res, pagination, total);

  res.status(200).json({
    count: orders.length,
    total,
    orders,
  });
};

// Get one order
export const getAdminSingleOrder = async (req, res) => {
  const order = await adminOrderService.getOrderForAdmin(req.params.id);

  res.status(200).json(order);
};

// Change order status
export const changeOrderStatus = async (req, res) => {
  const status = req.body?.status;

  await adminOrderService.changeOrderStatus(req.params.id, status);

  res.status(200).json({
    message: "Order status updated successfully",
    status,
  });
};

// Change payment status
export const changePaymentStatus = async (req, res) => {
  const paymentStatus = req.body?.payment_status;

  await adminOrderService.changePaymentStatus(req.params.id, paymentStatus);

  res.status(200).json({
    message: "Payment status updated successfully",
    payment_status: paymentStatus,
  });
};
