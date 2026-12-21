import { useCallback } from "react";

import { getProduct } from "../services/productService";
import { useFetch } from "./useFetch";

export function useProduct(id) {
  const fetcher = useCallback(() => getProduct(id), [id]);

  return useFetch(fetcher, null, "Could not load product.");
}
