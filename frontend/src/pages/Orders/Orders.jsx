import { useEffect, useState } from "react";

import api from "../../services/api";
import styles from "./Orders.module.css";

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await api.get("/orders");

        const orderList = Array.isArray(response.data)
          ? response.data
          : response.data.orders;

        if (!Array.isArray(orderList)) {
          throw new Error("Unexpected orders API response.");
        }

        setOrders(orderList);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            err.message ||
            "Could not load your orders.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  if (loading) {
    return (
      <main className={styles.ordersPage}>
        <p>Loading your orders...</p>
      </main>
    );
  }

  return (
    <main className={styles.ordersPage}>
      <h1>My Orders</h1>

      {error && <p className={styles.error}>{error}</p>}

      {!error && orders.length === 0 ? (
        <div className={styles.emptyOrders}>
          <h2>No orders yet</h2>
          <p>Your orders will appear here after checkout.</p>
        </div>
      ) : (
        <div className={styles.orderList}>
          {orders.map((order) => (
            <article key={order.id} className={styles.orderCard}>
              <div className={styles.orderHeader}>
                <h2>Order #{order.id}</h2>

                <span className={styles.status}>{order.status}</span>
              </div>

              <p>Date: {new Date(order.created_at).toLocaleDateString()}</p>

              <p>Payment: {order.payment_status}</p>

              <p className={styles.amount}>
                Total: {Number(order.total_amount).toLocaleString()} ETB
              </p>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

export default Orders;
