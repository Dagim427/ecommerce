import api from "./api";
import { getList } from "./getList";

export const getAllOrders = async () =>
  getList((await api.get("/admin/orders")).data, "orders");

export const updateOrderStatus = (id, status) =>
  api.patch(`/admin/orders/${id}/status`, { status });

export const updatePaymentStatus = (id, payment_status) =>
  api.patch(`/admin/orders/${id}/payment`, { payment_status });
