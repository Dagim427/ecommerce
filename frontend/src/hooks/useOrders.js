import { useState } from "react";

import { getMyOrders, getOrder } from "../services/orderService";
import { getErrorMessage } from "../services/getList";
import { useFetch } from "./useFetch";

const EMPTY = [];

export const useOrders = () =>
  useFetch(getMyOrders, EMPTY, "Could not load your orders.");

// Details of one order, loaded the first time they are needed.
export function useOrderDetails(orderId) {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    if (details || loading) return;

    try {
      setLoading(true);
      setError("");
      setDetails(await getOrder(orderId));
    } catch (err) {
      setError(getErrorMessage(err, "Could not load order details."));
    } finally {
      setLoading(false);
    }
  };

  return { details, loading, error, load };
}
