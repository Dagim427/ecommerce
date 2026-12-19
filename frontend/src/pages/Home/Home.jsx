import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import api from "../../services/api";
import FeaturedProducts from "../../components/FeaturedProducts/FeaturedProducts";

import styles from "./Home.module.css";

const trustItems = [
  {
    title: "Fast delivery",
    text: "We deliver your order quickly.",
    icon: (
      <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7zM7 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM17 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z" />
    ),
  },
  {
    title: "Secure payment",
    text: "Your payment details stay safe.",
    icon: (
      <path d="M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6zM9 12l2 2 4-4" />
    ),
  },
  {
    title: "Easy returns",
    text: "Return a product if there is a problem.",
    icon: <path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5" />,
  },
];

const getImageUrl = (url) =>
  url?.startsWith("http") ? url : `http://localhost:5000${url}`;

function Home() {
  const [categories, setCategories] = useState([]);
  const [heroProducts, setHeroProducts] = useState([]);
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

    // Use real product photos in the hero.
    const fetchHeroProducts = async () => {
      try {
        const response = await api.get("/products");

        const data = Array.isArray(response.data)
          ? response.data
          : response.data.products;

        if (Array.isArray(data)) {
          setHeroProducts(data.filter((item) => item.image_url).slice(0, 3));
        }
      } catch (error) {
        console.error("Could not load hero products:", error);
      }
    };

    fetchCategories();
    fetchHeroProducts();
  }, []);

  const scrollToCategories = () => {
    document
      .getElementById("categories")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <main className={styles.home}>
      {/* Hero section */}
      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <div className={styles.heroContent}>
            <h1>
              Find what you need.
              <br />
              Shop with confidence.
            </h1>

            <p className={styles.heroDescription}>
              Explore our products, compare prices, and order in a few simple
              steps.
            </p>

            <div className={styles.heroButtons}>
              <Link to="/products" className={styles.primaryButton}>
                Shop now
              </Link>

              <button
                type="button"
                className={styles.secondaryButton}
                onClick={scrollToCategories}
              >
                View categories
              </button>
            </div>
          </div>

          {heroProducts.length > 0 && (
            <div className={styles.heroVisual} aria-hidden="true">
              {heroProducts.map((product, index) => (
                <img
                  key={product.id}
                  src={getImageUrl(product.image_url)}
                  alt=""
                  className={`${styles.heroImage} ${styles[`heroImage${index + 1}`]}`}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Trust strip */}
      <section className={styles.trust} aria-label="Why shop with us">
        {trustItems.map((item) => (
          <div key={item.title} className={styles.trustItem}>
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {item.icon}
            </svg>

            <div>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </div>
          </div>
        ))}
      </section>

      {/* Categories section */}
      <section id="categories" className={styles.categories}>
        <h2>Shop by category</h2>
        <p className={styles.sectionText}>
          Choose a category to see its products.
        </p>

        {loading ? (
          <div className={styles.categoryGrid} aria-busy="true">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className={styles.skeletonCard} />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <p className={styles.sectionText}>No categories available yet.</p>
        ) : (
          <div className={styles.categoryGrid}>
            {categories.map((category, index) => (
              <Link
                key={category.id}
                to={`/products?category=${category.id}`}
                className={styles.categoryCard}
              >
                <span
                  className={`${styles.categoryIcon} ${styles[`tone${index % 4}`]}`}
                  aria-hidden="true"
                >
                  {category.name?.charAt(0).toUpperCase()}
                </span>

                <div>
                  <h3>{category.name}</h3>
                  <p>{category.description || "See all products"}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Featured products */}
      <FeaturedProducts />

      {/* Shopping call-to-action */}
      <section className={styles.callToAction}>
        <h2>Ready to start shopping?</h2>

        <p>Browse our complete product collection.</p>

        <Link to="/products">See all products</Link>
      </section>
    </main>
  );
}

export default Home;
