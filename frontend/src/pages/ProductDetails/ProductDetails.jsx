import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import ProductReviews from "../../components/ProductReviews/ProductReviews";

import styles from "./ProductDetails.module.css";

function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);

  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");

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

  // Add product to shopping cart. The toast message comes from CartContext.
  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    setAdding(true);
    await addToCart(product, quantity);
    setAdding(false);
  };

  // Loading placeholders.
  if (loading) {
    return (
      <main className={styles.container} aria-busy="true">
        <div className={styles.product}>
          <div className={`${styles.imagePanel} ${styles.skeleton}`} />

          <div className={styles.infoPanel}>
            <div className={`${styles.skeletonLine} ${styles.skeleton}`} />
            <div
              className={`${styles.skeletonLine} ${styles.skeletonTitle} ${styles.skeleton}`}
            />
            <div
              className={`${styles.skeletonLine} ${styles.skeletonPrice} ${styles.skeleton}`}
            />
            <div className={`${styles.skeletonLine} ${styles.skeleton}`} />
            <div className={`${styles.skeletonLine} ${styles.skeleton}`} />
          </div>
        </div>
      </main>
    );
  }

  // Product not found or server error.
  if (error && !product) {
    return (
      <main className={styles.container}>
        <div className={styles.notFound}>
          <h1>Product not found</h1>
          <p>{error}</p>
          <Link to="/products">Back to products</Link>
        </div>
      </main>
    );
  }

  const stock = Number(product.stock);
  const available = stock > 0;
  const price = Number(product.price);

  return (
    <main className={styles.container}>
      {/* Breadcrumb */}
      <nav className={styles.breadcrumb} aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to="/products">Products</Link>
        <span>/</span>
        <span className={styles.current}>{product.name}</span>
      </nav>

      <section className={styles.product}>
        {/* Image */}
        <div className={styles.imagePanel}>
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
            <div className={styles.noImage}>No image</div>
          )}
        </div>

        {/* Information */}
        <div className={styles.infoPanel}>
          <p className={styles.category}>
            {product.category_name || "Uncategorized"}
          </p>

          <h1>{product.name}</h1>

          <div className={styles.priceBox}>
            <p className={styles.price}>
              {price.toLocaleString()} <span>ETB</span>
            </p>

            {available ? (
              <span className={styles.inStock}>
                {stock <= 5 ? `Only ${stock} left` : "In stock"}
              </span>
            ) : (
              <span className={styles.outOfStock}>Out of stock</span>
            )}
          </div>

          <p className={styles.description}>
            {product.description || "No description available."}
          </p>

          {available && (
            <>
              <div className={styles.quantityRow}>
                <span className={styles.label}>Quantity</span>

                <div className={styles.stepper}>
                  <button
                    type="button"
                    onClick={decreaseQuantity}
                    disabled={quantity <= 1}
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>

                  <span aria-live="polite">{quantity}</span>

                  <button
                    type="button"
                    onClick={increaseQuantity}
                    disabled={quantity >= stock}
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
              </div>

              <p className={styles.subtotal}>
                Total:{" "}
                <strong>{(price * quantity).toLocaleString()} ETB</strong>
              </p>

              <button
                type="button"
                className={`${styles.addButton} ${styles.desktopOnly}`}
                onClick={handleAddToCart}
                disabled={adding}
              >
                {adding ? "Adding..." : "Add to cart"}
              </button>
            </>
          )}
        </div>
      </section>

      <ProductReviews productId={product.id} />

      {/* Sticky bar on phones */}
      {available && (
        <div className={styles.stickyBar}>
          <div>
            <p className={styles.stickyLabel}>Total</p>
            <p className={styles.stickyPrice}>
              {(price * quantity).toLocaleString()} ETB
            </p>
          </div>

          <button
            type="button"
            className={styles.addButton}
            onClick={handleAddToCart}
            disabled={adding}
          >
            {adding ? "Adding..." : "Add to cart"}
          </button>
        </div>
      )}
    </main>
  );
}

export default ProductDetails;
