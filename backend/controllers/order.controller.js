import * as orderService from "../services/order.service.js";

// Checkout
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

// View customer's orders
export const getMyOrders = async (req, res) => {
  const orders = await orderService.listMyOrders(req.user.id);

  res.status(200).json(orders);
};

// View one order
export const getSingleOrder = async (req, res) => {
  const order = await orderService.getMyOrder(req.user.id, req.params.id);

  res.status(200).json(order);
};
