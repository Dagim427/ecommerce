import * as orderService from "../services/order.service.js";
import { setPaginationHeaders } from "../utils/pagination.js";

export const checkout = async (req, res) => {
  const order = await orderService.placeOrder(
    req.user.id,
    req.body?.shipping_address,
  );

  res.status(201).json({
    message: "Order placed successfully",
    order,
  });
};

export const getMyOrders = async (req, res) => {
  const { orders, total, pagination } = await orderService.listMyOrders(
    req.user.id,
    req.validatedQuery,
  );

  setPaginationHeaders(res, pagination, total);

  res.status(200).json(orders);
};

export const getSingleOrder = async (req, res) => {
  const order = await orderService.getMyOrder(req.user.id, req.params.id);

  res.status(200).json(order);
};

export const cancelOrder = async (req, res) => {
  await orderService.cancelMyOrder(req.user.id, req.params.id);

  res.status(200).json({
    message: "Order cancelled",
    status: "cancelled",
  });
};
