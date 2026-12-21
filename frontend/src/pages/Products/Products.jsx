import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { useCategories, useProductSearch } from "../../hooks/useProducts";
import ProductCard from "../../components/ProductCard/ProductCard";
import styles from "./Products.module.css";

const PAGE_SIZE = 12;
const SORTS = ["price_asc", "price_desc"];

// Wait this long after the last key press before searching.
const SEARCH_DELAY = 350;

function Products() {
  const [searchParams, setSearchParams] = useSearchParams();

  // The address bar is the single source of truth, so a search, a filter or
  // a page can be bookmarked, shared and used with the back button.
  const search = (searchParams.get("search") || "").slice(0, 100);

  const categoryParam = searchParams.get("category") || "";
  const category = /^\d+$/.test(categoryParam) ? categoryParam : "";

  const sortParam = searchParams.get("sort") || "";
  const sort = SORTS.includes(sortParam) ? sortParam : "";

  const pageParam = Number(searchParams.get("page"));
  const page = Number.isInteger(pageParam) && pageParam > 1 ? pageParam : 1;

  const categoryData = useCategories();
  const productData = useProductSearch({
    search,
    category,
    sort,
    page,
    limit: PAGE_SIZE,
  });

  const categories = categoryData.data;
  const { products, total } = productData.data;
  const loading = productData.loading;
  const error = productData.error || categoryData.error;

  // Change some settings in the address. Any change except the page goes
  // back to page 1.
  const updateParams = useCallback(
    (changes) => {
      setSearchParams((old) => {
        const next = new URLSearchParams(old);

        for (const [key, value] of Object.entries(changes)) {
          if (value) next.set(key, value);
          else next.delete(key);
        }

        if (!("page" in changes)) next.delete("page");

        return next;
      });
    },
    [setSearchParams],
  );

  // The text in the search box. It is sent to the server only after the
  // customer stops typing.
  const [searchInput, setSearchInput] = useState(search);
  const [lastUrlSearch, setLastUrlSearch] = useState(search);

  // The address changed (for example the navbar search): update the box.
  if (lastUrlSearch !== search) {
    setLastUrlSearch(search);

    if (searchInput.trim() !== search) setSearchInput(search);
  }

  useEffect(() => {
    const term = searchInput.trim();

    if (term === search) return;

    const timer = setTimeout(
      () => updateParams({ search: term }),
      SEARCH_DELAY,
    );

    return () => clearTimeout(timer);
  }, [searchInput, search, updateParams]);

  const clearFilters = () => {
    setSearchInput("");
    setSearchParams({});
  };

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const goToPage = (newPage) => {
    updateParams({ page: newPage > 1 ? String(newPage) : "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const firstShown = (page - 1) * PAGE_SIZE + 1;
  const lastShown = firstShown + products.length - 1;

  return (
    <main className={styles.products}>
      <h1>Our Products</h1>

      <p className={styles.subtitle}>Find the products you need.</p>

      {/* Search, category and sorting controls */}
      <section className={styles.filters}>
        <input
          type="search"
          placeholder="Search by product name"
          aria-label="Search by product name"
          maxLength={100}
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
        />

        <select
          aria-label="Category"
          value={category}
          onChange={(event) => updateParams({ category: event.target.value })}
        >
          <option value="">All categories</option>

          {categories.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Sort"
          value={sort}
          onChange={(event) => updateParams({ sort: event.target.value })}
        >
          <option value="">Newest first</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
        </select>

        <button type="button" onClick={clearFilters}>
          Clear filters
        </button>
      </section>

      {error ? (
        <p className={styles.error}>{error}</p>
      ) : loading ? (
        <div className={styles.productGrid} aria-busy="true">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className={styles.skeleton}>
              <div className={styles.skeletonImage} />
              <div className={styles.skeletonLine} />
              <div className={`${styles.skeletonLine} ${styles.short}`} />
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className={styles.empty}>
          <h2>No products found</h2>
          <p>Try a different word, or remove some filters.</p>
          <button type="button" onClick={clearFilters}>
            Clear filters
          </button>
        </div>
      ) : (
        <>
          <p className={styles.resultCount} aria-live="polite">
            Showing {firstShown}-{lastShown} of {total} products
          </p>

          <div className={styles.productGrid}>
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {totalPages > 1 && (
            <nav className={styles.pagination} aria-label="Pagination">
              <button
                type="button"
                onClick={() => goToPage(page - 1)}
                disabled={page <= 1}
              >
                Previous
              </button>

              <span>
                Page {page} of {totalPages}
              </span>

              <button
                type="button"
                onClick={() => goToPage(page + 1)}
                disabled={page >= totalPages}
              >
                Next
              </button>
            </nav>
          )}
        </>
      )}
    </main>
  );
}

export default Products;
