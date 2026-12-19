import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import api from "../../services/api";
import FeaturedProducts from "../../components/FeaturedProducts/FeaturedProducts";

import styles from "./Home.module.css";

function Home() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get("/categories");

        const data = Array.isArray(response.data)
          ? response.data
          : response.data.categories;

        if (Array.isArray(data)) {
          setCategories(data);
        }
      } catch (error) {
        console.error("Could not load categories:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  return (
    <main className={styles.home}>
      {/* Hero section */}
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <p className={styles.eyebrow}>WELCOME TO OUR STORE</p>

          <h1>
            Find What You Need.
            <span> Shop With Confidence.</span>
          </h1>

          <p className={styles.heroDescription}>
            Explore our products, discover great choices, and enjoy a simple
            shopping experience.
          </p>

          <Link to="/products" className={styles.shopButton}>
            Shop Now
          </Link>
        </div>
      </section>

      {/* Categories section */}
      <section className={styles.categories}>
        <h2>Shop by Category</h2>
        <p>Explore our product categories.</p>

        {loading ? (
          <p>Loading categories...</p>
        ) : categories.length === 0 ? (
          <p>No categories available yet.</p>
        ) : (
          <div className={styles.categoryGrid}>
            {categories.map((category) => (
              <Link
                key={category.id}
                to={`/products?category=${category.id}`}
                className={styles.categoryCard}
              >
                <h3>{category.name}</h3>

                <p>{category.description || "Explore products"}</p>

                <span>Explore →</span>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Featured products */}
      <FeaturedProducts />

      {/* Shopping call-to-action */}
      <section className={styles.callToAction}>
        <h2>Ready to Start Shopping?</h2>

        <p>Browse our complete product collection today.</p>

        <Link to="/products">Explore All Products</Link>
      </section>
    </main>
  );
}

export default Home;
