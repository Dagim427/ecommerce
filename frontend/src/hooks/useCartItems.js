import { getCart } from "../services/cartService";
import { useFetch } from "./useFetch";

const EMPTY = { items: [], total: 0 };

export const useCartItems = (fallback = "Could not load your cart.") =>
  useFetch(getCart, EMPTY, fallback);
