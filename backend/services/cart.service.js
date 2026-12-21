import {
  getCartByUserId,
  findCartItem,
  addToCart,
  updateCartQuantity,
  removeFromCart,
} from "../models/cart.model.js";
import { getProductStock } from "../models/product.model.js";
import { AppError } from "../utils/AppError.js";

// Get the cart and its total price.
export const getCart = async (userId) => {
  const items = await getCartByUserId(userId);

  const total = items.reduce((sum, item) => sum + Number(item.subtotal), 0);

  return {
    items,
    total: Number(total.toFixed(2)),
  };
};

// Add a product. The new total quantity cannot be above the stock.
export const addItem = async (userId, { product_id: productId, quantity }) => {
  const product = await getProductStock(productId);

  if (!product) {
    throw new AppError("Product not found", 404);
  }

  const existingItem = await findCartItem(userId, productId);

  const newQuantity = (existingItem?.quantity || 0) + quantity;

  if (newQuantity > product.stock) {
    throw new AppError("Not enough stock available", 400);
  }

  await addToCart(userId, productId, quantity);
};

// Set a new quantity for a product that is already in the cart.
export const changeItemQuantity = async (userId, productId, quantity) => {
  const product = await getProductStock(productId);

  if (!product) {
    throw new AppError("Product not found", 404);
  }

  if (quantity > product.stock) {
    throw new AppError("Not enough stock available", 400);
  }

  const updated = await updateCartQuantity(userId, productId, quantity);

  if (!updated) {
    throw new AppError("Cart item not found", 404);
  }
};

export const removeItem = async (userId, productId) => {
  const deleted = await removeFromCart(userId, productId);

  if (!deleted) {
    throw new AppError("Cart item not found", 404);
  }
};
