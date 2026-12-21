import { getProducts } from "../services/productService";
import { getCategories } from "../services/categoryService";
import { useFetch } from "./useFetch";

const EMPTY = [];

export const useProducts = () =>
  useFetch(getProducts, EMPTY, "Could not load products.");

export const useCategories = () =>
  useFetch(getCategories, EMPTY, "Could not load categories.");
