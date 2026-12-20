import { useEffect, useMemo, useState } from "react";

import api from "../../services/api";
import { useToast } from "../../context/ToastContext";
import styles from "../../pages/Admin/Admin.module.css";

const orderStatuses = [
  "pending",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

const paymentStatuses = ["unpaid", "paid"];

const statusLabels = {
  pending: "Pending",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
  unpaid: "Not paid",
  paid: "Paid",
};

function AdminOrders() {
  const { showToast } = useToast();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [cancelId, setCancelId] = useState(null);
  const [statusFilter, setStatusFilter] = useState("");

  // Change this number to load the orders again.
  const [reloadKey, setReloadKey] = useState(0);
  const reload = () => setReloadKey((key) => key + 1);

  // Load all orders from the backend.
  useEffect(() => {
    let ignore = false;

    const loadOrders = async () => {
      try {
        const response = await api.get("/admin/orders");

        const data = Array.isArray(response.data)
          ? response.data
          : response.data.orders;

        if (!Array.isArray(data)) {
          throw new Error("Invalid orders API response.");
        }

        if (!ignore) {
          setOrders(data);
          setError("");
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Could not load orders.",
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadOrders();

    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  const visibleOrders = useMemo(
    () =>
      statusFilter
        ? orders.filter((order) => order.status === statusFilter)
        : orders,
    [orders, statusFilter],
  );

  // Update an order's delivery status.
  const updateStatus = async (orderId, status) => {
    setUpdatingId(orderId);

    try {
      await api.patch(`/admin/orders/${orderId}/status`, { status });

      showToast(
        `Order #${orderId} is now ${statusLabels[status].toLowerCase()}`,
      );
      setCancelId(null);
      reload();
    } catch (err) {
      showToast(
        err.response?.data?.message || "Could not update order status.",
        "error",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Cancelling needs one more click to confirm.
  const handleStatusChange = (orderId, status) => {
    if (status === "cancelled") {
      setCancelId(orderId);
      return;
    }

    updateStatus(orderId, status);
  };

  // Update payment status.
  const handlePaymentChange = async (orderId, payment_status) => {
    setUpdatingId(orderId);

    try {
      await api.patch(`/admin/orders/${orderId}/payment`, { payment_status });

      showToast(
        `Order #${orderId} marked as ${statusLabels[payment_status].toLowerCase()}`,
      );
      reload();
    } catch (err) {
      showToast(
        err.response?.data?.message || "Could not update payment status.",
        "error",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return <div className={`${styles.skeleton} ${styles.skeletonPanel}`} />;
  }

  return (
    <section className={styles.card}>
      <div className={styles.toolbar}>
        <h2>Customer orders ({orders.length})</h2>

        <div className={styles.buttonRow}>
          <select
            className={styles.search}
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Filter by status"
          >
            <option value="">All statuses</option>

            {orderStatuses.map((status) => (
              <option key={status} value={status}>
                {statusLabels[status]}
              </option>
            ))}
          </select>

          <button
            type="button"
            className={styles.ghostButton}
            onClick={reload}
            disabled={updatingId !== null}
          >
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      {orders.length === 0 ? (
        <p className={styles.empty}>No customer orders yet.</p>
      ) : visibleOrders.length === 0 ? (
        <p className={styles.empty}>No orders with this status.</p>
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Total</th>
                <th>Order status</th>
                <th>Payment</th>
                <th>Date</th>
              </tr>
            </thead>

            <tbody>
              {visibleOrders.map((order) => (
                <tr key={order.id}>
                  <td data-label="Order">
                    <strong>#{order.id}</strong>
                  </td>

                  <td data-label="Customer">
                    <div className={styles.customer}>
                      <strong>
                        {order.customer_name ||
                          order.user_name ||
                          order.name ||
                          `Customer #${order.user_id}`}
                      </strong>

                      {order.customer_email && (
                        <small>{order.customer_email}</small>
                      )}
                    </div>
                  </td>

                  <td data-label="Total">
                    {Number(order.total_amount).toLocaleString()} ETB
                  </td>

                  <td data-label="Order status">
                    <select
                      className={`${styles.statusSelect} ${styles[`status_${order.status}`] || ""}`}
                      value={order.status}
                      disabled={updatingId === order.id}
                      onChange={(event) =>
                        handleStatusChange(order.id, event.target.value)
                      }
                      aria-label={`Status of order ${order.id}`}
                    >
                      {orderStatuses.map((status) => (
                        <option key={status} value={status}>
                          {statusLabels[status]}
                        </option>
                      ))}
                    </select>

                    {cancelId === order.id && (
                      <div className={styles.confirm}>
                        <span>Cancel this order?</span>

                        <button
                          type="button"
                          className={styles.dangerButton}
                          onClick={() => updateStatus(order.id, "cancelled")}
                        >
                          Yes
                        </button>

                        <button
                          type="button"
                          className={styles.ghostButton}
                          onClick={() => setCancelId(null)}
                        >
                          No
                        </button>
                      </div>
                    )}
                  </td>

                  <td data-label="Payment">
                    <select
                      className={styles.statusSelect}
                      value={order.payment_status}
                      disabled={updatingId === order.id}
                      onChange={(event) =>
                        handlePaymentChange(order.id, event.target.value)
                      }
                      aria-label={`Payment of order ${order.id}`}
                    >
                      {paymentStatuses.map((status) => (
                        <option key={status} value={status}>
                          {statusLabels[status]}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td data-label="Date">
                    {order.created_at
                      ? new Date(order.created_at).toLocaleDateString(
                          undefined,
                          {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          },
                        )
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
