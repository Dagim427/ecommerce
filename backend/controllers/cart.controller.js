import db from "../config/database.js";

import {
  getCartByUserId,
  findCartItem,
  addToCart,
  updateCartQuantity,
  removeFromCart,
} from "../models/cart.model.js";

// View shopping cart
export const getMyCart = async (req, res) => {
  try {
    const items = await getCartByUserId(req.user.id);

    const total = items.reduce((sum, item) => sum + Number(item.subtotal), 0);

    res.status(200).json({
      items,
      total: Number(total.toFixed(2)),
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to get shopping cart",
    });
  }
};

// Add product to cart
export const addCartItem = async (req, res) => {
  try {
    const productId = Number(req.body.product_id);
    const quantity = req.body.quantity ?? 1;

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({
        message: "Valid product_id is required",
      });
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      return res.status(400).json({
        message: "Quantity must be a positive integer",
      });
    }

    const [products] = await db.execute(
      "SELECT id, stock FROM products WHERE id = ?",
      [productId],
    );

    if (products.length === 0) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    const existingItem = await findCartItem(req.user.id, productId);

    const newQuantity = (existingItem?.quantity || 0) + quantity;

    if (newQuantity > products[0].stock) {
      return res.status(400).json({
        message: "Not enough stock available",
      });
    }

    await addToCart(req.user.id, productId, quantity);

    res.status(201).json({
      message: "Product added to cart successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to add product to cart",
    });
  }
};

// Update cart quantity
export const changeCartQuantity = async (req, res) => {
  try {
    const productId = Number(req.params.productId);
    const { quantity } = req.body;

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    if (!Number.isInteger(quantity) || quantity <= 0) {
      return res.status(400).json({
        message: "Quantity must be a positive integer",
      });
    }

    const [products] = await db.execute(
      "SELECT stock FROM products WHERE id = ?",
      [productId],
    );

    if (products.length === 0) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    if (quantity > products[0].stock) {
      return res.status(400).json({
        message: "Not enough stock available",
      });
    }

    const updated = await updateCartQuantity(req.user.id, productId, quantity);

    if (!updated) {
      return res.status(404).json({
        message: "Cart item not found",
      });
    }

    res.status(200).json({
      message: "Cart quantity updated",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to update cart",
    });
  }
};

// Remove product from cart
export const deleteCartItem = async (req, res) => {
  try {
    const productId = Number(req.params.productId);

    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    const deleted = await removeFromCart(req.user.id, productId);

    if (!deleted) {
      return res.status(404).json({
        message: "Cart item not found",
      });
    }

    res.status(200).json({
      message: "Product removed from cart",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to remove product",
    });
  }
};
