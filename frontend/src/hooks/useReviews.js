import { useCallback } from "react";

import { getReviews } from "../services/reviewService";
import { useFetch } from "./useFetch";

const EMPTY = [];

export function useReviews(productId) {
  const fetcher = useCallback(() => getReviews(productId), [productId]);

  return useFetch(fetcher, EMPTY, "Could not load reviews.");
}
