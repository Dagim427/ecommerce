import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";

import api from "../../services/api";
import ProductCard from "../../components/ProductCard/ProductCard";
import styles from "./Products.module.css";

function Products() {
  const [searchParams] = useSearchParams();
  const searchFromUrl = searchParams.get("search") || "";

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [search, setSearch] = useState(searchParams.get("search") || "");

  const [category, setCategory] = useState(searchParams.get("category") || "");

  const [sort, setSort] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Update the search box when the navbar search is used.
  const [lastUrlSearch, setLastUrlSearch] = useState(searchFromUrl);

  if (lastUrlSearch !== searchFromUrl) {
    setLastUrlSearch(searchFromUrl);
    setSearch(searchFromUrl);
  }

  // Fetch products and categories.
  useEffect(() => {
    const fetchData = async () => {
      try {
        setError("");

        const [productResponse, categoryResponse] = await Promise.all([
          api.get("/products"),
          api.get("/categories"),
        ]);

        const productList = Array.isArray(productResponse.data)
          ? productResponse.data
          : productResponse.data.products;

        const categoryList = Array.isArray(categoryResponse.data)
          ? categoryResponse.data
          : categoryResponse.data.categories;

        if (!Array.isArray(productList)) {
          throw new Error("Invalid products API response.");
        }

        if (!Array.isArray(categoryList)) {
          throw new Error("Invalid categories API response.");
        }

        setProducts(productList);
        setCategories(categoryList);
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

    fetchData();
  }, []);

  // Search, filter and sort products.
  const filteredProducts = useMemo(() => {
    let result = [...products];

    // Search by product name.
    if (search.trim()) {
      const searchTerm = search.toLowerCase().trim();

      result = result.filter((product) =>
        product.name.toLowerCase().includes(searchTerm),
      );
    }

    // Filter by category.
    if (category) {
      result = result.filter(
        (product) => String(product.category_id) === String(category),
      );
    }

    // Sort by price.
    if (sort === "low-high") {
      result.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sort === "high-low") {
      result.sort((a, b) => Number(b.price) - Number(a.price));
    }

    return result;
  }, [products, search, category, sort]);

  const clearFilters = () => {
    setSearch("");
    setCategory("");
    setSort("");
  };

  if (loading) {
    return (
      <main className={styles.products}>
        <h1>Our Products</h1>

        <div className={styles.productGrid} aria-busy="true">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className={styles.skeleton}>
              <div className={styles.skeletonImage} />
              <div className={styles.skeletonLine} />
              <div className={`${styles.skeletonLine} ${styles.short}`} />
            </div>
          ))}
        </div>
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

      <p className={styles.subtitle}>Find the products you need.</p>

      {/* Search, category and sorting controls */}
      <section className={styles.filters}>
        <input
          type="search"
          placeholder="Search by product name"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <select
          value={category}
          onChange={(event) => setCategory(event.target.value)}
        >
          <option value="">All categories</option>

          {categories.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>

        <select value={sort} onChange={(event) => setSort(event.target.value)}>
          <option value="">Sort by</option>
          <option value="low-high">Price: low to high</option>
          <option value="high-low">Price: high to low</option>
        </select>

        <button type="button" onClick={clearFilters}>
          Clear filters
        </button>
      </section>

      <p className={styles.resultCount}>
        Showing {filteredProducts.length} of {products.length} products
      </p>

      {filteredProducts.length === 0 ? (
        <div className={styles.empty}>
          <h2>No products found</h2>
          <p>Try a different word, or remove some filters.</p>
          <button type="button" onClick={clearFilters}>
            Clear filters
          </button>
        </div>
      ) : (
        <div className={styles.productGrid}>
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </main>
  );
}

export default Products;
