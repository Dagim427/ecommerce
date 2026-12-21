import { useState } from "react";
import { Link } from "react-router-dom";

import { useToast } from "../../context/ToastContext";
import { useOrderDetails, useOrders } from "../../hooks/useOrders";
import { getErrorMessage } from "../../services/getList";
import { cancelOrder } from "../../services/orderService";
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

function OrderCard({ order, onChanged }) {
  const { showToast } = useToast();
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const {
    details,
    loading: loadingDetails,
    error: detailsError,
    load,
  } = useOrderDetails(order.id);

  const status = order.status;
  const cancelled = status === "cancelled";
  const currentStage = stages.indexOf(status);
  const paid = order.payment_status === "paid";

  // A customer can cancel only while the store has not started on the order.
  const canCancel = status === "pending";

  // Load the products of this order the first time it is opened.
  const toggleDetails = () => {
    if (!open) load();
    setOpen(!open);
  };

  const handleCancel = async () => {
    try {
      setCancelling(true);
      await cancelOrder(order.id);
      showToast(`Order #${order.id} was cancelled`);
    } catch (err) {
      showToast(getErrorMessage(err, "Could not cancel the order."), "error");
    } finally {
      setCancelling(false);
      setConfirming(false);
      // Load the list again: the status may have changed in the meantime.
      onChanged();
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

      {canCancel &&
        (confirming ? (
          <div className={styles.cancelBox} role="group">
            <p>Cancel this order? The items go back to the store.</p>

            <div className={styles.cancelActions}>
              <button
                type="button"
                className={styles.cancelConfirm}
                onClick={handleCancel}
                disabled={cancelling}
              >
                {cancelling ? "Cancelling..." : "Yes, cancel order"}
              </button>

              <button
                type="button"
                className={styles.keepButton}
                onClick={() => setConfirming(false)}
                disabled={cancelling}
              >
                Keep order
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            className={styles.cancelButton}
            onClick={() => setConfirming(true)}
          >
            Cancel order
          </button>
        ))}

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
  const { data: orders, loading, error, reload } = useOrders();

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
            <OrderCard key={order.id} order={order} onChanged={reload} />
          ))}
        </div>
      )}
    </main>
  );
}

export default Orders;
