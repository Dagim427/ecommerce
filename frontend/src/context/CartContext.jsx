import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import api from "../services/api";
import { useAuth } from "./AuthContext";
import { useToast } from "./ToastContext";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();

  const [count, setCount] = useState(0);

  // Reload the number of items in the cart.
  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCount(0);
      return;
    }

    try {
      const response = await api.get("/cart");
      const items = response.data.items || [];

      setCount(items.reduce((sum, item) => sum + Number(item.quantity), 0));
    } catch {
      setCount(0);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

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

export function useCart() {
  return useContext(CartContext);
}
