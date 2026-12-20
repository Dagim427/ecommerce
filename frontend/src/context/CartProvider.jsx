import { useCallback, useEffect, useState } from "react";

import api from "../services/api";
import { CartContext } from "./CartContext";
import { useAuth } from "./AuthContext";
import { useToast } from "./ToastContext";

// Ask the backend how many items are in the cart.
const loadCartCount = async () => {
  const response = await api.get("/cart");
  const items = response.data.items || [];

  return items.reduce((sum, item) => sum + Number(item.quantity), 0);
};

export function CartProvider({ children }) {
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const userId = user?.id ?? null;

  // The count is saved together with the user it belongs to.
  // This way another user never sees an old number.
  const [cart, setCart] = useState({ userId: null, count: 0 });

  const count = isAuthenticated && cart.userId === userId ? cart.count : 0;

  // Reload the number of items in the cart.
  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) return;

    try {
      setCart({ userId, count: await loadCartCount() });
    } catch {
      setCart({ userId, count: 0 });
    }
  }, [isAuthenticated, userId]);

  // Load the count when a user logs in.
  useEffect(() => {
    if (!isAuthenticated) return;

    let ignore = false;

    const load = async () => {
      try {
        const newCount = await loadCartCount();

        if (!ignore) setCart({ userId, count: newCount });
      } catch {
        if (!ignore) setCart({ userId, count: 0 });
      }
    };

    load();

    return () => {
      ignore = true;
    };
  }, [isAuthenticated, userId]);

  // Add one product to the cart. Returns true when it worked.
  const addToCart = async (product, quantity = 1) => {
    try {
      await api.post("/cart", { product_id: product.id, quantity });
      await refreshCart();
      showToast(`${product.name} added to cart`);
      return true;
    } catch (err) {
      showToast(
        err.response?.data?.message || "Could not add product to cart.",
        "error",
      );
      return false;
    }
  };

  return (
    <CartContext.Provider value={{ count, refreshCart, addToCart }}>
      {children}
    </CartContext.Provider>
  );
}
