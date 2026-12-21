import { useCallback } from "react";

import { getProducts, searchProducts } from "../services/productService";
import { getCategories } from "../services/categoryService";
import { useFetch } from "./useFetch";

const EMPTY = [];

export const useProducts = () =>
  useFetch(getProducts, EMPTY, "Could not load products.");

export const useCategories = () =>
  useFetch(getCategories, EMPTY, "Could not load categories.");

const EMPTY_RESULT = { products: [], total: 0 };
const SEARCH_ERROR = "Could not load products.";

// One page of products for the shop page. It loads again whenever the search,
// category, sort or page changes.
export function useProductSearch({ search, category, sort, page, limit }) {
  const fetcher = useCallback(
    () => searchProducts({ search, category, sort, page, limit }),
    [search, category, sort, page, limit],
  );

  return useFetch(fetcher, EMPTY_RESULT, SEARCH_ERROR);
}
