import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";

import styles from "./ProductCard.module.css";

function ProductCard({ product }) {
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const stock = Number(product.stock);
  const inStock = stock > 0;

  const handleAdd = () => {
    if (!isAuthenticated) {
      navigate("/login");
      return;
    }

    addToCart(product, 1);
  };

  return (
    <article className={styles.card}>
      <Link to={`/products/${product.id}`} className={styles.productLink}>
        <div className={styles.imageContainer}>
          {product.image_url ? (
            <img
              src={
                product.image_url?.startsWith("http")
                  ? product.image_url
                  : `http://localhost:5000${product.image_url}`
              }
              alt={product.name}
              className={styles.image}
              loading="lazy"
            />
          ) : (
            <div className={styles.noImage}>No image</div>
          )}

          {!inStock && <span className={styles.soldOut}>Out of stock</span>}
          {inStock && stock <= 5 && (
            <span className={styles.lowStock}>Only {stock} left</span>
          )}
        </div>

        <div className={styles.details}>
          {product.category_name && (
            <p className={styles.category}>{product.category_name}</p>
          )}

          <h2>{product.name}</h2>

          <p className={styles.description}>
            {product.description || "No description available."}
          </p>

          <p className={styles.price}>
            {Number(product.price).toLocaleString()} <span>ETB</span>
          </p>
        </div>
      </Link>

      <div className={styles.footer}>
        <button
          type="button"
          className={styles.addButton}
          onClick={handleAdd}
          disabled={!inStock}
        >
          {inStock ? "Add to cart" : "Out of stock"}
        </button>
      </div>
    </article>
  );
}

export default ProductCard;
