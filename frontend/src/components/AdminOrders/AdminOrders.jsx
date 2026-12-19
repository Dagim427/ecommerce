import { useEffect, useState } from "react";
import api from "../../services/api";
import styles from "./AdminOrders.module.css";

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const orderStatuses = [
    "pending",
    "processing",
    "shipped",
    "delivered",
    "cancelled",
  ];

  const paymentStatuses = ["unpaid", "paid"];

  // Load all orders from the backend.
  const fetchOrders = async () => {
    try {
      setError("");

      const response = await api.get("/admin/orders");

      const data = Array.isArray(response.data)
        ? response.data
        : response.data.orders;

      if (!Array.isArray(data)) {
        throw new Error("Invalid orders API response.");
      }

      setOrders(data);
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Could not load orders.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  // Update an order's delivery status.
  const handleStatusChange = async (orderId, status) => {
    if (status === "cancelled") {
      const confirmed = window.confirm(
        "Are you sure you want to cancel this order?",
      );

      if (!confirmed) {
        return;
      }
    }

    setError("");
    setSuccess("");
    setUpdatingId(orderId);

    try {
      await api.patch(`/admin/orders/${orderId}/status`, { status });

      setSuccess(`Order #${orderId} status updated.`);
      await fetchOrders();
    } catch (err) {
      setError(err.response?.data?.message || "Could not update order status.");
    } finally {
      setUpdatingId(null);
    }
  };

  // Update payment status.
  const handlePaymentChange = async (orderId, payment_status) => {
    setError("");
    setSuccess("");
    setUpdatingId(orderId);

    try {
      await api.patch(`/admin/orders/${orderId}/payment`, { payment_status });

      setSuccess(`Order #${orderId} payment updated.`);
      await fetchOrders();
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not update payment status.",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return (
      <section className={styles.container}>
        <p>Loading orders...</p>
      </section>
    );
  }

  return (
    <section className={styles.container}>
      <div className={styles.heading}>
        <h2>Manage Customer Orders</h2>

        <button
          type="button"
          onClick={fetchOrders}
          disabled={updatingId !== null}
        >
          Refresh Orders
        </button>
      </div>

      {error && <p className={styles.error}>{error}</p>}

      {success && <p className={styles.success}>{success}</p>}

      <p className={styles.count}>Total Orders: {orders.length}</p>

      {orders.length === 0 ? (
        <p>No customer orders found.</p>
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Total</th>
                <th>Order Status</th>
                <th>Payment Status</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td>#{order.id}</td>

                  <td>
                    {order.user_name ||
                      order.name ||
                      `Customer #${order.user_id}`}
                  </td>

                  <td>{Number(order.total_amount).toFixed(2)}</td>

                  <td>
                    <select
                      value={order.status}
                      disabled={updatingId === order.id}
                      onChange={(event) =>
                        handleStatusChange(order.id, event.target.value)
                      }
                    >
                      {orderStatuses.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td>
                    <select
                      value={order.payment_status}
                      disabled={updatingId === order.id}
                      onChange={(event) =>
                        handlePaymentChange(order.id, event.target.value)
                      }
                    >
                      {paymentStatuses.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td>
                    {order.created_at
                      ? new Date(order.created_at).toLocaleDateString()
                      : "Not available"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default AdminOrders;
