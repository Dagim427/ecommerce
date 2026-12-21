import { getAllOrders } from "../services/adminOrderService";
import { useFetch } from "./useFetch";

const EMPTY = [];

export const useAdminOrders = () =>
  useFetch(getAllOrders, EMPTY, "Could not load orders.");
