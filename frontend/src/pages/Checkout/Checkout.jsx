import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import api from "../../services/api";
import { useCart } from "../../context/CartContext";

import styles from "./Checkout.module.css";

const steps = ["Address", "Payment", "Review"];

function Checkout() {
  const navigate = useNavigate();
  const { refreshCart } = useCart();

  const [cart, setCart] = useState([]);
  const [total, setTotal] = useState(0);

  const [step, setStep] = useState(1);
  const [shippingAddress, setShippingAddress] = useState("");
  const [addressError, setAddressError] = useState("");

  const [placedOrder, setPlacedOrder] = useState(null);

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

  const placeOrder = async () => {
    try {
      setSubmitting(true);
      setError("");

      const response = await api.post("/orders/checkout", {
        shipping_address: shippingAddress.trim(),
      });

      await refreshCart();

      setPlacedOrder({
        id: response.data.order?.orderId,
        total: Number(response.data.order?.totalAmount) || total,
      });
    } catch (err) {
      setError(
        err.response?.data?.message || "Checkout failed. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setError("");

    if (step === 1) {
      if (!shippingAddress.trim()) {
        setAddressError("Please enter your delivery address.");
        return;
      }

      setAddressError("");
      setStep(2);
      return;
    }

    if (step === 2) {
      setStep(3);
      return;
    }

    placeOrder();
  };

  // Success page after the order is placed.
  if (placedOrder) {
    return (
      <main className={styles.checkoutPage}>
        <div className={styles.success}>
          <div className={styles.successIcon} aria-hidden="true">
            <svg
              width="36"
              height="36"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m5 12 5 5 9-10" />
            </svg>
          </div>

          <h1>Order placed</h1>
          <p className={styles.successText}>
            Thank you! We received your order.
          </p>

          <dl className={styles.successDetails}>
            {placedOrder.id && (
              <div>
                <dt>Order number</dt>
                <dd>#{placedOrder.id}</dd>
              </div>
            )}

            <div>
              <dt>Total</dt>
              <dd>{placedOrder.total.toLocaleString()} ETB</dd>
            </div>

            <div>
              <dt>Payment</dt>
              <dd>Cash on delivery</dd>
            </div>
          </dl>

          <div className={styles.successButtons}>
            <button
              type="button"
              className={styles.primaryButton}
              onClick={() => navigate("/orders")}
            >
              View my orders
            </button>

            <Link to="/products" className={styles.secondaryButton}>
              Continue shopping
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (loading) {
    return (
      <main className={styles.checkoutPage} aria-busy="true">
        <h1>Checkout</h1>

        <div className={styles.checkoutLayout}>
          <div className={styles.skeletonForm} />
          <div className={styles.skeletonSummary} />
        </div>
      </main>
    );
  }

  return (
    <main className={styles.checkoutPage}>
      <h1>Checkout</h1>

      {cart.length === 0 ? (
        <div className={styles.emptyCart}>
          <h2>Your cart is empty</h2>
          <p>Add products before you check out.</p>

          <Link to="/products" className={styles.primaryButton}>
            Start shopping
          </Link>
        </div>
      ) : (
        <>
          {/* Progress */}
          <ol className={styles.steps} aria-label="Checkout steps">
            {steps.map((label, index) => {
              const number = index + 1;
              const state =
                number < step
                  ? styles.done
                  : number === step
                    ? styles.current
                    : "";

              return (
                <li
                  key={label}
                  className={`${styles.stepItem} ${state}`}
                  aria-current={number === step ? "step" : undefined}
                >
                  <span className={styles.stepNumber}>
                    {number < step ? "✓" : number}
                  </span>
                  <span className={styles.stepLabel}>{label}</span>
                </li>
              );
            })}
          </ol>

          {error && <p className={styles.error}>{error}</p>}

          <div className={styles.checkoutLayout}>
            <form className={styles.checkoutForm} onSubmit={handleSubmit}>
              {/* Step 1: Address */}
              {step === 1 && (
                <>
                  <h2>Delivery address</h2>

                  <label htmlFor="shippingAddress">
                    Where should we deliver your order?
                  </label>

                  <textarea
                    id="shippingAddress"
                    value={shippingAddress}
                    onChange={(event) => setShippingAddress(event.target.value)}
                    placeholder="Name, phone number, city, street and house number"
                    rows="5"
                    maxLength={1000}
                    aria-invalid={Boolean(addressError)}
                    aria-describedby={addressError ? "addressError" : undefined}
                  />

                  {addressError && (
                    <p id="addressError" className={styles.fieldError}>
                      {addressError}
                    </p>
                  )}
                </>
              )}

              {/* Step 2: Payment */}
              {step === 2 && (
                <>
                  <h2>Payment method</h2>

                  <label
                    className={styles.paymentOption}
                    htmlFor="cashOnDelivery"
                  >
                    <input type="radio" checked readOnly id="cashOnDelivery" />

                    <span>
                      <strong>Cash on delivery</strong>
                      <small>Pay with cash when you receive your order.</small>
                    </span>
                  </label>
                </>
              )}

              {/* Step 3: Review */}
              {step === 3 && (
                <>
                  <h2>Review your order</h2>

                  <div className={styles.reviewBlock}>
                    <div className={styles.reviewHeader}>
                      <h3>Delivery address</h3>
                      <button type="button" onClick={() => setStep(1)}>
                        Change
                      </button>
                    </div>

                    <p className={styles.addressText}>
                      {shippingAddress.trim()}
                    </p>
                  </div>

                  <div className={styles.reviewBlock}>
                    <div className={styles.reviewHeader}>
                      <h3>Payment</h3>
                      <button type="button" onClick={() => setStep(2)}>
                        Change
                      </button>
                    </div>

                    <p>Cash on delivery</p>
                  </div>
                </>
              )}

              <div className={styles.formButtons}>
                {step > 1 && (
                  <button
                    type="button"
                    className={styles.backButton}
                    onClick={() => setStep(step - 1)}
                    disabled={submitting}
                  >
                    Back
                  </button>
                )}

                <button
                  type="submit"
                  className={styles.primaryButton}
                  disabled={submitting}
                >
                  {step < 3
                    ? "Continue"
                    : submitting
                      ? "Placing order..."
                      : "Place order"}
                </button>
              </div>
            </form>

            <aside className={styles.orderSummary}>
              <h2>Order summary</h2>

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
        </>
      )}
    </main>
  );
}

export default Checkout;
