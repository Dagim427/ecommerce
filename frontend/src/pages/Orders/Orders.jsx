import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import api from "../../services/api";
import styles from "./Orders.module.css";

// Order stages shown in the progress bar.
const stages = ["pending", "processing", "shipped", "delivered"];

const statusLabels = {
  pending: "Pending",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const formatDate = (value) =>
  new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

function OrderCard({ order }) {
  const [open, setOpen] = useState(false);
  const [details, setDetails] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  const status = order.status;
  const cancelled = status === "cancelled";
  const currentStage = stages.indexOf(status);
  const paid = order.payment_status === "paid";

  // Load the products of this order the first time it is opened.
  const toggleDetails = async () => {
    const willOpen = !open;

    setOpen(willOpen);

    if (!willOpen || details) {
      return;
    }

    try {
      setLoadingDetails(true);
      setDetailsError("");

      const response = await api.get(`/orders/${order.id}`);

      setDetails(response.data);
    } catch (err) {
      setDetailsError(
        err.response?.data?.message || "Could not load order details.",
      );
    } finally {
      setLoadingDetails(false);
    }
  };

  return (
    <article className={styles.orderCard}>
      <div className={styles.orderHeader}>
        <div>
          <h2>Order #{order.id}</h2>
          <p className={styles.date}>{formatDate(order.created_at)}</p>
        </div>

        <span className={`${styles.status} ${styles[status] || ""}`}>
          {statusLabels[status] || status}
        </span>
      </div>

      {/* Progress */}
      {cancelled ? (
        <p className={styles.cancelledNote}>This order was cancelled.</p>
      ) : (
        <ol className={styles.progress} aria-label="Order progress">
          {stages.map((stage, index) => (
            <li
              key={stage}
              className={index <= currentStage ? styles.reached : ""}
              aria-current={index === currentStage ? "step" : undefined}
            >
              <span className={styles.dot} />
              <span className={styles.stageLabel}>{statusLabels[stage]}</span>
            </li>
          ))}
        </ol>
      )}

      <div className={styles.orderFooter}>
        <span
          className={`${styles.payment} ${paid ? styles.paid : styles.unpaid}`}
        >
          {paid ? "Paid" : "Not paid yet"}
        </span>

        <p className={styles.amount}>
          {Number(order.total_amount).toLocaleString()} ETB
        </p>
      </div>

      <button
        type="button"
        className={styles.detailsButton}
        onClick={toggleDetails}
        aria-expanded={open}
      >
        {open ? "Hide details" : "View details"}
      </button>

      {open && (
        <div className={styles.details}>
          {loadingDetails && <p className={styles.muted}>Loading details...</p>}

          {detailsError && <p className={styles.error}>{detailsError}</p>}

          {details && (
            <>
              <ul className={styles.items}>
                {(details.items || []).map((item) => (
                  <li key={item.id || item.product_id}>
                    <span>
                      {item.product_name} × {item.quantity}
                    </span>

                    <strong>
                      {(Number(item.price) * item.quantity).toLocaleString()}{" "}
                      ETB
                    </strong>
                  </li>
                ))}
              </ul>

              {details.shipping_address && (
                <div className={styles.address}>
                  <h3>Delivery address</h3>
                  <p>{details.shipping_address}</p>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </article>
  );
}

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
      <main className={styles.ordersPage} aria-busy="true">
        <h1>My orders</h1>

        <div className={styles.orderList}>
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className={styles.skeleton} />
          ))}
        </div>
      </main>
    );
  }

  return (
    <main className={styles.ordersPage}>
      <h1>My orders</h1>

      {error && <p className={styles.error}>{error}</p>}

      {!error && orders.length === 0 ? (
        <div className={styles.emptyOrders}>
          <h2>No orders yet</h2>
          <p>Your orders will show here after you check out.</p>

          <Link to="/products" className={styles.shopButton}>
            Start shopping
          </Link>
        </div>
      ) : (
        <div className={styles.orderList}>
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </main>
  );
}

export default Orders;
