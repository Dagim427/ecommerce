import { Link } from "react-router-dom";

import styles from "./ProductCard.module.css";

function ProductCard({ product }) {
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
            />
          ) : (
            <div className={styles.noImage}>No image available</div>
          )}
        </div>

        <div className={styles.details}>
          <h2>{product.name}</h2>

          {product.category_name && (
            <p className={styles.category}>{product.category_name}</p>
          )}

          <p className={styles.description}>
            {product.description || "No description available."}
          </p>

          <p className={styles.price}>
            {Number(product.price).toLocaleString()} ETB
          </p>

          <p className={styles.stock}>
            {product.stock > 0 ? `${product.stock} available` : "Out of stock"}
          </p>

          <span className={styles.viewButton}>View Details</span>
        </div>
      </Link>
    </article>
  );
}

export default ProductCard;
