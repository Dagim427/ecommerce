import { useEffect, useState } from "react";

import api from "../../services/api";
import ProductCard from "../../components/ProductCard/ProductCard";

import styles from "./Products.module.css";

function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await api.get("/products");

        // The backend may return an array directly
        // or an object containing a products array.
        const productList = Array.isArray(response.data)
          ? response.data
          : response.data.products;

        if (!Array.isArray(productList)) {
          throw new Error("Unexpected products API response.");
        }

        setProducts(productList);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            err.message ||
            "Could not load products.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  if (loading) {
    return (
      <main className={styles.products}>
        <p>Loading products...</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className={styles.products}>
        <p className={styles.error}>{error}</p>
      </main>
    );
  }

  return (
    <main className={styles.products}>
      <h1>Our Products</h1>

      {products.length === 0 ? (
        <p>No products available yet.</p>
      ) : (
        <div className={styles.productGrid}>
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </main>
  );
}

export default Products;
