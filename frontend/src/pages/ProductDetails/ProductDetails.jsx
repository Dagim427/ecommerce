import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import ProductReviews from "../../components/ProductReviews/ProductReviews";

import styles from "./ProductDetails.module.css";

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { isAuthenticated } = useAuth();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);

  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load product information.
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/products/${id}`);

        const data = response.data.product || response.data;

        if (!data || !data.id) {
          throw new Error("Product not found.");
        }

        setProduct(data);
        setQuantity(1);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            err.message ||
            "Could not load product.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  // Increase quantity.
  const increaseQuantity = () => {
    setQuantity((previous) => Math.min(previous + 1, Number(product.stock)));
  };

  // Decrease quantity.
  const decreaseQuantity = () => {
    setQuantity((previous) => Math.max(previous - 1, 1));
  };

  // Add product to shopping cart.
  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    try {
      setAdding(true);
      setError("");
      setSuccess("");

      await api.post("/cart", {
        product_id: product.id,
        quantity,
      });

      setSuccess("Product added to your cart!");
    } catch (err) {
      setError(err.response?.data?.message || "Could not add product to cart.");
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <main className={styles.container}>
        <p>Loading product...</p>
      </main>
    );
  }

  if (error && !product) {
    return (
      <main className={styles.container}>
        <p className={styles.error}>{error}</p>
      </main>
    );
  }

  const stock = Number(product.stock);
  const available = stock > 0;

  return (
    <main className={styles.container}>
      <section className={styles.product}>
        <div className={styles.imageContainer}>
          {product.image_url ? (
            <img
              src={
                product.image_url?.startsWith("http")
                  ? product.image_url
                  : `http://localhost:5000${product.image_url}`
              }
              alt={product.name}
            />
          ) : (
            <div className={styles.noImage}>No Product Image</div>
          )}
        </div>

        <div className={styles.details}>
          <p className={styles.category}>
            {product.category_name || "Uncategorized"}
          </p>

          <h1>{product.name}</h1>

          <p className={styles.price}>{Number(product.price).toFixed(2)}</p>

          <p className={styles.description}>
            {product.description || "No description available."}
          </p>

          <p className={available ? styles.inStock : styles.outOfStock}>
            {available ? `In Stock: ${stock}` : "Out of Stock"}
          </p>

          {available && (
            <>
              <div className={styles.quantity}>
                <span>Quantity:</span>

                <button
                  type="button"
                  onClick={decreaseQuantity}
                  disabled={quantity <= 1}
                >
                  −
                </button>

                <span>{quantity}</span>

                <button
                  type="button"
                  onClick={increaseQuantity}
                  disabled={quantity >= stock}
                >
                  +
                </button>
              </div>

              <p className={styles.subtotal}>
                Subtotal: {(Number(product.price) * quantity).toFixed(2)}
              </p>

              <button
                type="button"
                className={styles.addButton}
                onClick={handleAddToCart}
                disabled={adding}
              >
                {adding ? "Adding..." : "Add to Cart"}
              </button>
            </>
          )}

          {error && <p className={styles.error}>{error}</p>}

          {success && <p className={styles.success}>{success}</p>}
        </div>
      </section>

      <ProductReviews productId={product.id} />
    </main>
  );
}

export default ProductDetails;
