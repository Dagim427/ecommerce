import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import api from "../../services/api";
import ProductCard from "../ProductCard/ProductCard";

import styles from "./FeaturedProducts.module.css";

function FeaturedProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await api.get("/products");

        const data = Array.isArray(response.data)
          ? response.data
          : response.data.products;

        if (!Array.isArray(data)) {
          throw new Error("Invalid products response.");
        }

        // Show the first four products as featured products.
        setProducts(data.slice(0, 4));
      } catch (err) {
        setError(
          err.response?.data?.message ||
            err.message ||
            "Could not load featured products.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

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
          {Array.from({ length: 4 }).map((_, index) => (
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
