import { Link } from "react-router-dom";

import { useProducts } from "../../hooks/useProducts";
import ProductCard from "../ProductCard/ProductCard";

import styles from "./FeaturedProducts.module.css";

function FeaturedProducts() {
  const { data, loading, error } = useProducts();

  // Show the first five products as featured products.
  const products = data.slice(0, 5);

  return (
    <section className={styles.featured}>
      <div className={styles.heading}>
        <div>
          <h2>Featured products</h2>
          <p>Popular products from our store.</p>
        </div>

        <Link to="/products">View all products</Link>
      </div>

      {loading ? (
        <div className={styles.grid} aria-busy="true">
          {Array.from({ length: 5}).map((_, index) => (
            <div key={index} className={styles.skeleton} />
          ))}
        </div>
      ) : error ? (
        <p className={styles.error}>{error}</p>
      ) : products.length === 0 ? (
        <p>No products available yet.</p>
      ) : (
        <div className={styles.grid}>
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}

export default FeaturedProducts;
