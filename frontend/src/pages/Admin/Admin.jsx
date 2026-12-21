import { useState } from "react";

import { getImageUrl } from "../../services/api";
import { useAdminProducts } from "../../hooks/useAdminProducts";
import styles from "./Admin.module.css";

import AdminCategories from "../../components/AdminCategories/AdminCategories";
import AdminOrders from "../../components/AdminOrders/AdminOrders";

const tabs = [
  { id: "products", label: "Products" },
  { id: "categories", label: "Categories" },
  { id: "orders", label: "Orders" },
];

function StockBadge({ stock }) {
  const amount = Number(stock);

  if (amount <= 0) {
    return (
      <span className={`${styles.badge} ${styles.badgeRed}`}>Out of stock</span>
    );
  }

  if (amount <= 5) {
    return (
      <span className={`${styles.badge} ${styles.badgeAmber}`}>
        Low: {amount}
      </span>
    );
  }

  return (
    <span className={`${styles.badge} ${styles.badgeGreen}`}>{amount}</span>
  );
}

function Admin() {
  const [tab, setTab] = useState("products");

  const {
    products,
    categories,
    loading,
    error,
    reload,
    query,
    setQuery,
    confirmId,
    setConfirmId,
    editingId,
    existingImage,
    imagePreview,
    fileInputRef,
    formRef,
    saving,
    formError,
    form,
    filteredProducts,
    outOfStock,
    handleChange,
    handleImageChange,
    handleRemoveImage,
    resetForm,
    handleEdit,
    handleSubmit,
    handleDelete,
  } = useAdminProducts();

  // Change tab. The product form needs fresh categories.
  const handleTabChange = (id) => {
    setTab(id);

    if (id === "products") {
      reload();
    }
  };

  // The image shown in the form box: new image first, then the old one
  const shownImage =
    imagePreview || (existingImage ? getImageUrl(existingImage) : "");

  // Loading placeholders
  if (loading) {
    return (
      <main className={styles.admin} aria-busy="true">
        <h1>Admin dashboard</h1>

        <div className={styles.stats}>
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className={`${styles.skeleton} ${styles.skeletonStat}`}
            />
          ))}
        </div>

        <div className={`${styles.skeleton} ${styles.skeletonPanel}`} />
      </main>
    );
  }

  return (
    <main className={styles.admin}>
      <h1>Admin dashboard</h1>
      <p className={styles.subtitle}>
        Manage your products, categories and orders.
      </p>

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      {/* Numbers */}
      <div className={styles.stats}>
        <div className={styles.stat}>
          <span>Products</span>
          <strong>{products.length}</strong>
        </div>

        <div className={styles.stat}>
          <span>Categories</span>
          <strong>{categories.length}</strong>
        </div>

        <div className={styles.stat}>
          <span>Out of stock</span>
          <strong className={outOfStock > 0 ? styles.statWarn : ""}>
            {outOfStock}
          </strong>
        </div>
      </div>

      {/* Tabs */}
      <div className={styles.tabs} role="tablist" aria-label="Admin sections">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            className={`${styles.tab} ${tab === item.id ? styles.tabActive : ""}`}
            onClick={() => handleTabChange(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* ---------- Products ---------- */}
      {tab === "products" && (
        <>
          <section className={styles.card} ref={formRef}>
            <h2>
              {editingId ? `Edit product #${editingId}` : "Add new product"}
            </h2>

            <form onSubmit={handleSubmit} className={styles.productForm}>
              <div className={styles.formColumn}>
                <div className={styles.field}>
                  <label htmlFor="name">Product name</label>
                  <input
                    id="name"
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    maxLength={200}
                    required
                  />
                </div>

                <div className={styles.field}>
                  <label htmlFor="description">Description</label>
                  <textarea
                    id="description"
                    name="description"
                    rows="4"
                    value={form.description}
                    onChange={handleChange}
                  />
                </div>

                <div className={styles.formRow}>
                  <div className={styles.field}>
                    <label htmlFor="price">Price (ETB)</label>
                    <input
                      id="price"
                      type="number"
                      name="price"
                      value={form.price}
                      onChange={handleChange}
                      min="0"
                      step="0.01"
                      required
                    />
                  </div>

                  <div className={styles.field}>
                    <label htmlFor="stock">Stock</label>
                    <input
                      id="stock"
                      type="number"
                      name="stock"
                      value={form.stock}
                      onChange={handleChange}
                      min="0"
                      step="1"
                      required
                    />
                  </div>
                </div>

                <div className={styles.field}>
                  <label htmlFor="category_id">Category</label>
                  <select
                    id="category_id"
                    name="category_id"
                    value={form.category_id}
                    onChange={handleChange}
                  >
                    <option value="">No category</option>

                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className={styles.formColumn}>
                <div className={styles.field}>
                  <label htmlFor="productImage">Product image</label>

                  <div className={styles.dropBox}>
                    {shownImage ? (
                      <img
                        src={shownImage}
                        alt="Product preview"
                        className={styles.imagePreview}
                      />
                    ) : (
                      <span>No image selected</span>
                    )}
                  </div>

                  <input
                    ref={fileInputRef}
                    id="productImage"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageChange}
                  />

                  <p className={styles.hint}>
                    {editingId
                      ? "Choose a new image only if you want to change it."
                      : "JPG, PNG or WEBP. Maximum 5 MB."}
                  </p>

                  {shownImage && (
                    <button
                      type="button"
                      className={styles.ghostButton}
                      onClick={handleRemoveImage}
                    >
                      {imagePreview && existingImage
                        ? "Use the old image"
                        : "Remove image"}
                    </button>
                  )}
                </div>

                {formError && (
                  <p className={styles.error} role="alert">
                    {formError}
                  </p>
                )}

                <div className={styles.buttonRow}>
                  <button
                    type="submit"
                    className={styles.primaryButton}
                    disabled={saving}
                  >
                    {saving
                      ? "Saving..."
                      : editingId
                        ? "Save changes"
                        : "Add product"}
                  </button>

                  {editingId && (
                    <button
                      type="button"
                      className={styles.ghostButton}
                      onClick={resetForm}
                      disabled={saving}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            </form>
          </section>

          <section className={styles.card}>
            <div className={styles.toolbar}>
              <h2>All products ({products.length})</h2>

              <input
                type="search"
                className={styles.search}
                placeholder="Search products"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                aria-label="Search products"
              />
            </div>

            {products.length === 0 ? (
              <p className={styles.empty}>
                No products yet. Add your first product above.
              </p>
            ) : filteredProducts.length === 0 ? (
              <p className={styles.empty}>No product matches your search.</p>
            ) : (
              <div className={styles.tableWrapper}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Price</th>
                      <th>Stock</th>
                      <th>Action</th>
                    </tr>
                  </thead>

                  <tbody>
                    {filteredProducts.map((product) => (
                      <tr
                        key={product.id}
                        className={
                          editingId === product.id ? styles.rowEditing : ""
                        }
                      >
                        <td data-label="Product">
                          <div className={styles.productCell}>
                            {product.image_url ? (
                              <img
                                src={getImageUrl(product.image_url)}
                                alt=""
                                className={styles.productImage}
                              />
                            ) : (
                              <span className={styles.noImage}>—</span>
                            )}

                            <div>
                              <strong>{product.name}</strong>
                              <small>
                                #{product.id}
                                {product.category_name
                                  ? ` · ${product.category_name}`
                                  : ""}
                              </small>
                            </div>
                          </div>
                        </td>

                        <td data-label="Price">
                          {Number(product.price).toLocaleString()} ETB
                        </td>

                        <td data-label="Stock">
                          <StockBadge stock={product.stock} />
                        </td>

                        <td data-label="Action">
                          {confirmId === product.id ? (
                            <div className={styles.confirm}>
                              <span>Delete?</span>

                              <button
                                type="button"
                                className={styles.dangerButton}
                                onClick={() => handleDelete(product.id)}
                              >
                                Yes
                              </button>

                              <button
                                type="button"
                                className={styles.ghostButton}
                                onClick={() => setConfirmId(null)}
                              >
                                No
                              </button>
                            </div>
                          ) : (
                            <div className={styles.buttonRow}>
                              <button
                                type="button"
                                className={styles.ghostButton}
                                onClick={() => handleEdit(product)}
                              >
                                Edit
                              </button>

                              <button
                                type="button"
                                className={styles.dangerLink}
                                onClick={() => setConfirmId(product.id)}
                              >
                                Delete
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}

      {/* ---------- Categories ---------- */}
      {tab === "categories" && <AdminCategories />}

      {/* ---------- Orders ---------- */}
      {tab === "orders" && <AdminOrders />}
    </main>
  );
}

export default Admin;
