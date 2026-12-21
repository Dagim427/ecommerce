import api from "./api";

export const getCart = async () => {
  const { data } = await api.get("/cart");

  return { items: data.items || [], total: Number(data.total) || 0 };
};

export const addCartItem = (productId, quantity) =>
  api.post("/cart", { product_id: productId, quantity });

export const updateCartItem = (productId, quantity) =>
  api.put(`/cart/${productId}`, { quantity });

export const removeCartItem = (productId) => api.delete(`/cart/${productId}`);
