import * as cartService from "../services/cart.service.js";

// View shopping cart
export const getMyCart = async (req, res) => {
  const { items, total } = await cartService.getCart(req.user.id);

  res.status(200).json({ items, total });
};

// Add product to cart
export const addCartItem = async (req, res) => {
  await cartService.addItem(req.user.id, req.body ?? {});

  res.status(201).json({
    message: "Product added to cart successfully",
  });
};

// Update cart quantity
export const changeCartQuantity = async (req, res) => {
  await cartService.changeItemQuantity(
    req.user.id,
    req.params.productId,
    req.body?.quantity,
  );

  res.status(200).json({
    message: "Cart quantity updated",
  });
};

// Remove product from cart
export const deleteCartItem = async (req, res) => {
  await cartService.removeItem(req.user.id, req.params.productId);

  res.status(200).json({
    message: "Product removed from cart",
  });
};
