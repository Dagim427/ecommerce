import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import api, { getImageUrl } from "../../services/api";
import { useCart } from "../../context/CartContext";
import { useToast } from "../../context/ToastContext";
import styles from "./Cart.module.css";

function TrashIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v5M14 11v5" />
    </svg>
  );
}

function Cart() {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [removingId, setRemovingId] = useState(null);

  const navigate = useNavigate();
  const { refreshCart } = useCart();
  const { showToast } = useToast();

  // Change this number to load the cart again.
  const [reloadKey, setReloadKey] = useState(0);
  const reload = () => setReloadKey((key) => key + 1);

  // Get cart items from the backend.
  useEffect(() => {
    let ignore = false;

    const loadCart = async () => {
      try {
        const response = await api.get("/cart");

        if (!ignore) {
          setItems(response.data.items ?? []);
          setTotal(Number(response.data.total) || 0);
          setError("");
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err.response?.data?.message || "Could not load your shopping cart.",
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadCart();

    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  // Update product quantity.
  const handleQuantityChange = async (productId, nextQuantity, stock) => {
    const maxStock = Math.max(0, Number(stock) || 0);
    const clampedQuantity = Math.max(
      1,
      Math.min(Number(nextQuantity), maxStock || 1),
    );

    try {
      setUpdatingId(productId);

      await api.put(`/cart/${productId}`, {
        quantity: clampedQuantity,
      });

      reload();
      await refreshCart();
    } catch (err) {
      showToast(
        err.response?.data?.message || "Could not update product quantity.",
        "error",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Remove a product from the cart.
  const handleRemove = async (productId, name) => {
    try {
      setRemovingId(productId);

      await api.delete(`/cart/${productId}`);

      reload();
      await refreshCart();
      showToast(`${name} removed from cart`);
    } catch (err) {
      showToast(
        err.response?.data?.message || "Could not remove product.",
        "error",
      );
    } finally {
      setRemovingId(null);
    }
  };

  const itemCount = items.reduce(
    (sum, item) => sum + (Number(item.quantity) || 0),
    0,
  );

  // Loading placeholders.
  if (loading) {
    return (
      <main className={styles.cartPage} aria-busy="true">
        <h1>Shopping cart</h1>

        <div className={styles.cartLayout}>
          <div className={styles.cartItems}>
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className={styles.skeletonItem} />
            ))}
          </div>

          <div className={styles.skeletonSummary} />
        </div>
      </main>
    );
  }

  return (
    <main className={styles.cartPage}>
      <h1>
        Shopping cart
        {items.length > 0 && (
          <span className={styles.count}>
            {itemCount} {itemCount === 1 ? "item" : "items"}
          </span>
        )}
      </h1>

      {error && <p className={styles.error}>{error}</p>}

      {items.length === 0 ? (
        <div className={styles.emptyCart}>
          <svg
            width="56"
            height="56"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="9" cy="21" r="1" />
            <circle cx="20" cy="21" r="1" />
            <path d="M1 1h4l2.7 13.4a2 2 0 0 0 2 1.6h9.7a2 2 0 0 0 2-1.6L23 6H6" />
          </svg>

          <h2>Your cart is empty</h2>
          <p>Add some products and they will show here.</p>

          <Link to="/products" className={styles.shopButton}>
            Start shopping
          </Link>
        </div>
      ) : (
        <div className={styles.cartLayout}>
          <section className={styles.cartItems}>
            {items.map((item) => {
              const currentQty = Number(item.quantity) || 1;
              const stock = Math.max(0, Number(item.stock) || 0);
              const isUpdating = updatingId === item.product_id;
              const isRemoving = removingId === item.product_id;
              const atMax = stock > 0 && currentQty >= stock;

              return (
                <article
                  key={item.product_id}
                  className={`${styles.cartItem} ${
                    isRemoving ? styles.fading : ""
                  }`}
                >
                  <Link
                    to={`/products/${item.product_id}`}
                    className={styles.imageContainer}
                  >
                    {item.image_url ? (
                      <img src={getImageUrl(item.image_url)} alt={item.name} />
                    ) : (
                      <span>No image</span>
                    )}
                  </Link>

                  <div className={styles.itemDetails}>
                    <div className={styles.itemTop}>
                      <div>
                        <h2>
                          <Link to={`/products/${item.product_id}`}>
                            {item.name}
                          </Link>
                        </h2>

                        <p className={styles.unitPrice}>
                          {Number(item.price).toLocaleString()} ETB each
                        </p>
                      </div>

                      <p className={styles.subtotal}>
                        {Number(item.subtotal).toLocaleString()} ETB
                      </p>
                    </div>

                    <div className={styles.itemBottom}>
                      <div className={styles.stepper}>
                        <button
                          type="button"
                          onClick={() =>
                            handleQuantityChange(
                              item.product_id,
                              currentQty - 1,
                              stock,
                            )
                          }
                          disabled={isUpdating || currentQty <= 1}
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>

                        <span aria-live="polite">{currentQty}</span>

                        <button
                          type="button"
                          onClick={() =>
                            handleQuantityChange(
                              item.product_id,
                              currentQty + 1,
                              stock,
                            )
                          }
                          disabled={isUpdating || atMax}
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>

                      {atMax && (
                        <span className={styles.maxNote}>Maximum in stock</span>
                      )}

                      <button
                        type="button"
                        onClick={() => handleRemove(item.product_id, item.name)}
                        disabled={isRemoving}
                        className={styles.removeButton}
                      >
                        <TrashIcon />
                        {isRemoving ? "Removing..." : "Remove"}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>

          <aside className={styles.summary}>
            <h2>Order summary</h2>

            <div className={styles.summaryRow}>
              <span>Items ({itemCount})</span>
              <span>{total.toLocaleString()} ETB</span>
            </div>

            <div className={styles.totalRow}>
              <span>Total</span>
              <strong>{total.toLocaleString()} ETB</strong>
            </div>

            <button
              type="button"
              className={styles.checkoutButton}
              onClick={() => navigate("/checkout")}
            >
              Go to checkout
            </button>

            <Link to="/products" className={styles.continueLink}>
              Continue shopping
            </Link>
          </aside>
        </div>
      )}
    </main>
  );
}

export default Cart;
