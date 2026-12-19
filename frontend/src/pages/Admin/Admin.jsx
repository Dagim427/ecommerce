import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";

import api from "../../services/api";
import { useToast } from "../../context/ToastContext";
import styles from "./Admin.module.css";

import AdminCategories from "../../components/AdminCategories/AdminCategories";
import AdminOrders from "../../components/AdminOrders/AdminOrders";

const tabs = [
  {
    id: "products",
    label: "Products",
    icon: "M21 8 12 3 3 8v8l9 5 9-5zM3 8l9 5 9-5M12 13v8",
  },
  {
    id: "categories",
    label: "Categories",
    icon: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  },
  {
    id: "orders",
    label: "Orders",
    icon: "M9 3h6v3H9zM7 5H5v16h14V5h-2M9 12h6M9 16h6",
  },
];

const emptyForm = {
  name: "",
  description: "",
  price: "",
  stock: "",
  category_id: "",
};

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
  const { showToast } = useToast();

  const [tab, setTab] = useState("products");

  // Products and categories
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [query, setQuery] = useState("");
  const [confirmId, setConfirmId] = useState(null);

  // Image upload states
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const fileInputRef = useRef(null);

  // Loading and saving states
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Messages
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");

  // Product form
  const [form, setForm] = useState(emptyForm);

  // Clean up image preview URL
  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  // Load products and categories
  const fetchData = async (showLoading = false) => {
    try {
      if (showLoading) {
        setLoading(true);
      }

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
          "Could not load admin data.",
      );
    } finally {
      if (showLoading) {
        setLoading(false);
      }
    }
  };

  // Load data when component mounts
  useEffect(() => {
    fetchData(true);
  }, []);

  // Change tab. The product form needs fresh categories.
  const handleTabChange = (id) => {
    setTab(id);

    if (id === "products") {
      fetchData();
    }
  };

  const filteredProducts = useMemo(() => {
    const term = query.trim().toLowerCase();

    if (!term) return products;

    return products.filter((product) =>
      product.name.toLowerCase().includes(term),
    );
  }, [products, query]);

  const outOfStock = products.filter((item) => Number(item.stock) <= 0).length;

  // Handle normal form inputs
  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previousForm) => ({
      ...previousForm,
      [name]: value,
    }));
  };

  // Select image from local computer
  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setFormError("Please select a JPG, PNG, or WEBP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setFormError("Image must be smaller than 5 MB.");
      event.target.value = "";
      return;
    }

    setFormError("");

    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  // Remove selected image
  const handleRemoveImage = () => {
    setSelectedImage(null);
    setImagePreview("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Upload image to backend
  const uploadProductImage = async () => {
    if (!selectedImage) {
      return null;
    }

    const formData = new FormData();

    formData.append("image", selectedImage);

    const response = await api.post("/products/upload", formData);

    if (!response.data.image_url) {
      throw new Error("Image URL was not returned by the server.");
    }

    return response.data.image_url;
  };

  // Reset product form
  const resetForm = () => {
    setForm(emptyForm);
    handleRemoveImage();
  };

  // Add a new product
  const handleSubmit = async (event) => {
    event.preventDefault();

    setFormError("");

    if (!form.name.trim()) {
      setFormError("Please enter a product name.");
      return;
    }

    if (
      form.price === "" ||
      !Number.isFinite(Number(form.price)) ||
      Number(form.price) < 0
    ) {
      setFormError("Price must be a valid non-negative number.");
      return;
    }

    if (
      form.stock === "" ||
      !Number.isInteger(Number(form.stock)) ||
      Number(form.stock) < 0
    ) {
      setFormError("Stock must be a non-negative whole number.");
      return;
    }

    try {
      setSaving(true);

      // Step 1: Upload selected image
      const uploadedImageUrl = await uploadProductImage();

      // Step 2: Prepare product information
      const productData = {
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        stock: Number(form.stock),
        category_id: form.category_id ? Number(form.category_id) : null,
        image_url: uploadedImageUrl,
      };

      // Step 3: Save product in MySQL
      await api.post("/products", productData);

      showToast("Product added");

      resetForm();
      await fetchData();
    } catch (err) {
      setFormError(
        err.response?.data?.message || err.message || "Could not add product.",
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete a product (after the user clicks "Yes" in the row)
  const handleDelete = async (productId) => {
    try {
      await api.delete(`/products/${productId}`);

      showToast("Product deleted");
      setConfirmId(null);

      await fetchData();
    } catch (err) {
      setConfirmId(null);
      showToast(
        err.response?.data?.message || "Could not delete product.",
        "error",
      );
    }
  };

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
          <section className={styles.card}>
            <h2>Add new product</h2>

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
                    {imagePreview ? (
                      <img
                        src={imagePreview}
                        alt="Selected product preview"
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

                  <p className={styles.hint}>JPG, PNG or WEBP. Maximum 5 MB.</p>

                  {imagePreview && (
                    <button
                      type="button"
                      className={styles.ghostButton}
                      onClick={handleRemoveImage}
                    >
                      Remove image
                    </button>
                  )}
                </div>

                {formError && (
                  <p className={styles.error} role="alert">
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  className={styles.primaryButton}
                  disabled={saving}
                >
                  {saving ? "Saving product..." : "Add product"}
                </button>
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
                      <tr key={product.id}>
                        <td data-label="Product">
                          <div className={styles.productCell}>
                            {product.image_url ? (
                              <img
                                src={
                                  product.image_url?.startsWith("http")
                                    ? product.image_url
                                    : `http://localhost:5000${product.image_url}`
                                }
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
                            <button
                              type="button"
                              className={styles.dangerLink}
                              onClick={() => setConfirmId(product.id)}
                            >
                              Delete
                            </button>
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
