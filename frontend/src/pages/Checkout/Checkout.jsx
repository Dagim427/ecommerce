import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../../services/api";

import styles from "./Checkout.module.css";

function Checkout() {
  const navigate = useNavigate();

  const [cart, setCart] = useState([]);
  const [total, setTotal] = useState(0);

  const [shippingAddress, setShippingAddress] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchCart = async () => {
      try {
        const response = await api.get("/cart");

        setCart(response.data.items || []);
        setTotal(Number(response.data.total) || 0);
      } catch (err) {
        setError(err.response?.data?.message || "Could not load your cart.");
      } finally {
        setLoading(false);
      }
    };

    fetchCart();
  }, []);

  const handleCheckout = async (e) => {
    e.preventDefault();

    setError("");

    if (!shippingAddress.trim()) {
      setError("Please enter your shipping address.");
      return;
    }

    if (cart.length === 0) {
      setError("Your shopping cart is empty.");
      return;
    }

    try {
      setSubmitting(true);

      await api.post("/orders/checkout", {
        shipping_address: shippingAddress.trim(),
      });

      navigate("/orders");
    } catch (err) {
      setError(
        err.response?.data?.message || "Checkout failed. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <main className={styles.checkoutPage}>
        <p>Loading checkout...</p>
      </main>
    );
  }

  return (
    <main className={styles.checkoutPage}>
      <h1>Checkout</h1>

      {error && <p className={styles.error}>{error}</p>}

      {cart.length === 0 ? (
        <div className={styles.emptyCart}>
          <h2>Your cart is empty</h2>
          <p>Add products before checking out.</p>

          <button onClick={() => navigate("/products")}>
            Continue Shopping
          </button>
        </div>
      ) : (
        <div className={styles.checkoutLayout}>
          <form className={styles.checkoutForm} onSubmit={handleCheckout}>
            <h2>Shipping Information</h2>

            <label htmlFor="shippingAddress">Full Shipping Address</label>

            <textarea
              id="shippingAddress"
              value={shippingAddress}
              onChange={(e) => setShippingAddress(e.target.value)}
              placeholder="Enter your full delivery address"
              rows="5"
              maxLength={1000}
              required
            />

            <h2>Payment Method</h2>

            <div className={styles.paymentOption}>
              <input type="radio" checked readOnly id="cashOnDelivery" />

              <label htmlFor="cashOnDelivery">Cash on Delivery</label>
            </div>

            <button type="submit" disabled={submitting}>
              {submitting ? "Placing Order..." : "Place Order"}
            </button>
          </form>

          <aside className={styles.orderSummary}>
            <h2>Order Summary</h2>

            {cart.map((item) => (
              <div key={item.product_id} className={styles.summaryItem}>
                <span>
                  {item.name} × {item.quantity}
                </span>

                <strong>{Number(item.subtotal).toLocaleString()} ETB</strong>
              </div>
            ))}

            <div className={styles.total}>
              <span>Total</span>

              <strong>{total.toLocaleString()} ETB</strong>
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}

export default Checkout;
