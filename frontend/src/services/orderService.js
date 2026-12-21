import api from "./api";
import { getList } from "./getList";

export const getMyOrders = async () =>
  getList((await api.get("/orders")).data, "orders");

export const getOrder = async (id) => (await api.get(`/orders/${id}`)).data;

export const checkout = async (shippingAddress) =>
  (await api.post("/orders/checkout", { shipping_address: shippingAddress }))
    .data.order;

export const cancelOrder = async (id) =>
  (await api.patch(`/orders/${id}/cancel`)).data;
