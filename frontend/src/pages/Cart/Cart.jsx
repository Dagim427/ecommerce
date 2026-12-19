import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../../services/api";
import styles from "./Cart.module.css";

function Cart() {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [removingId, setRemovingId] = useState(null);

  const navigate = useNavigate();

  // Get cart items from the backend.
  const fetchCart = useCallback(async () => {
    try {
      setError("");

      const response = await api.get("/cart");

      setItems(response.data.items ?? []);
      setTotal(Number(response.data.total) || 0);
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not load your shopping cart.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  // Update product quantity.
  const handleQuantityChange = async (productId, nextQuantity, stock) => {
    const maxStock = Math.max(0, Number(stock) || 0);
    const clampedQuantity = Math.max(
      1,
      Math.min(Number(nextQuantity), maxStock || 1),
    );

    try {
      setUpdatingId(productId);
      setError("");

      await api.put(`/cart/${productId}`, {
        quantity: clampedQuantity,
      });

      await fetchCart();
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not update product quantity.",
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Remove a product from the cart.
  const handleRemove = async (productId) => {
    try {
      setRemovingId(productId);
      setError("");

      await api.delete(`/cart/${productId}`);

      await fetchCart();
    } catch (err) {
      setError(err.response?.data?.message || "Could not remove product.");
    } finally {
      setRemovingId(null);
    }
  };

  if (loading) {
    return (
      <main className={styles.cartPage}>
        <p>Loading your shopping cart...</p>
      </main>
    );
  }

  return (
    <main className={styles.cartPage}>
      <h1>Shopping Cart</h1>

      {error && <p className={styles.error}>{error}</p>}

      {items.length === 0 ? (
        <div className={styles.emptyCart}>
          <h2>Your cart is empty</h2>
          <p>Start shopping and add products to your cart.</p>

          <a href="/products" className={styles.shopButton}>
            Continue Shopping
          </a>
        </div>
      ) : (
        <div className={styles.cartLayout}>
          <section className={styles.cartItems}>
            {items.map((item) => {
              const currentQty = Number(item.quantity) || 1;
              const stock = Math.max(0, Number(item.stock) || 0);
              const isUpdating = updatingId === item.product_id;
              const isRemoving = removingId === item.product_id;

              return (
                <article key={item.product_id} className={styles.cartItem}>
                  <div className={styles.imageContainer}>
                    {item.image_url ? (
                      <img
                        src={
                          item.image_url?.startsWith("http")
                            ? item.image_url
                            : `http://localhost:5000${item.image_url}`
                        }
                        alt={item.name}
                      />
                    ) : (
                      <span>No image</span>
                    )}
                  </div>

                  <div className={styles.itemDetails}>
                    <h2>{item.name}</h2>

                    <p className={styles.price}>
                      {Number(item.price).toLocaleString()} ETB
                    </p>

                    <p>
                      Subtotal: {Number(item.subtotal).toLocaleString()} ETB
                    </p>

                    <span className={styles.quantityLabel}>Quantity</span>

                    <div className={styles.quantityControl}>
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
                        -
                      </button>

                      <span>{currentQty}</span>

                      <button
                        type="button"
                        onClick={() =>
                          handleQuantityChange(
                            item.product_id,
                            currentQty + 1,
                            stock,
                          )
                        }
                        disabled={
                          isUpdating || (stock > 0 && currentQty >= stock)
                        }
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>

                    {isUpdating && <p>Updating...</p>}

                    <button
                      type="button"
                      onClick={() => handleRemove(item.product_id)}
                      disabled={isRemoving}
                      className={styles.removeButton}
                    >
                      {isRemoving ? "Removing..." : "Remove"}
                    </button>
                  </div>
                </article>
              );
            })}
          </section>

          <aside className={styles.summary}>
            <h2>Order Summary</h2>

            <div className={styles.totalRow}>
              <span>Total</span>

              <strong>{total.toLocaleString()} ETB</strong>
            </div>

            <button
              type="button"
              className={styles.checkoutButton}
              onClick={() => navigate("/checkout")}
            >
              Proceed to Checkout
            </button>
          </aside>
        </div>
      )}
    </main>
  );
}

export default Cart;
