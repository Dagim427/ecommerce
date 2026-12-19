import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import ProductReviews from "../ProductReviews/ProductReviews";

import api from "../../services/api";
import { useAuth } from "../../context/AuthContext";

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
  const [message, setMessage] = useState("");

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/products/${id}`);

        const productData = response.data.product || response.data;

        setProduct(productData);
      } catch (err) {
        setError(err.response?.data?.message || "Could not load this product.");
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleQuantityChange = (e) => {
    const value = Number(e.target.value);

    if (Number.isInteger(value) && value >= 1 && value <= product.stock) {
      setQuantity(value);
    }
  };

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    try {
      setAdding(true);
      setError("");
      setMessage("");

      await api.post("/cart", {
        product_id: product.id,
        quantity,
      });

      setMessage("Product added to your cart successfully!");
    } catch (err) {
      setError(err.response?.data?.message || "Could not add product to cart.");
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <main className={styles.detailsPage}>
        <p>Loading product...</p>
      </main>
    );
  }

  if (error && !product) {
    return (
      <main className={styles.detailsPage}>
        <p className={styles.error}>{error}</p>
        <Link to="/products">Back to Products</Link>
      </main>
    );
  }

  if (!product) {
    return null;
  }

  return (
    <main className={styles.detailsPage}>
      <Link to="/products" className={styles.backLink}>
        ← Back to Products
      </Link>

      <section className={styles.productContainer}>
        <div className={styles.imageContainer}>
          {product.image_url ? (
            <img src={product.image_url} alt={product.name} />
          ) : (
            <div className={styles.noImage}>No image available</div>
          )}
        </div>

        <div className={styles.productInfo}>
          <h1>{product.name}</h1>

          {product.category_name && (
            <p className={styles.category}>{product.category_name}</p>
          )}

          <p className={styles.description}>
            {product.description || "No description available."}
          </p>

          <h2 className={styles.price}>
            {Number(product.price).toLocaleString()} ETB
          </h2>

          <p className={styles.stock}>
            {product.stock > 0
              ? `${product.stock} items available`
              : "Out of stock"}
          </p>

          {product.stock > 0 && (
            <>
              <label htmlFor="quantity">Quantity</label>

              <input
                id="quantity"
                type="number"
                min="1"
                max={product.stock}
                value={quantity}
                onChange={handleQuantityChange}
                className={styles.quantityInput}
              />

              <button
                onClick={handleAddToCart}
                disabled={adding}
                className={styles.addButton}
              >
                {adding ? "Adding..." : "Add to Cart"}
              </button>
            </>
          )}

          {message && <p className={styles.success}>{message}</p>}

          {error && <p className={styles.error}>{error}</p>}
        </div>
      </section>
      <ProductReviews productId={product.id} />
    </main>
  );
}

export default ProductDetails;
