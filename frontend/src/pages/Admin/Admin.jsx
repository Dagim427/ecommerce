import { useEffect, useMemo, useRef, useState } from "react";

import api, { getImageUrl } from "../../services/api";
import { useToast } from "../../context/ToastContext";
import styles from "./Admin.module.css";

import AdminCategories from "../../components/AdminCategories/AdminCategories";
import AdminOrders from "../../components/AdminOrders/AdminOrders";

const tabs = [
  { id: "products", label: "Products" },
  { id: "categories", label: "Categories" },
  { id: "orders", label: "Orders" },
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

  // Editing: id of the product we are editing, and its current image
  const [editingId, setEditingId] = useState(null);
  const [existingImage, setExistingImage] = useState("");

  // Image upload states
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const fileInputRef = useRef(null);
  const formRef = useRef(null);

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

  // Change this number to load products and categories again.
  const [reloadKey, setReloadKey] = useState(0);
  const reload = () => setReloadKey((key) => key + 1);

  // Load products and categories
  useEffect(() => {
    let ignore = false;

    const loadData = async () => {
      try {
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

        if (!ignore) {
          setProducts(productList);
          setCategories(categoryList);
          setError("");
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Could not load admin data.",
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  // Change tab. The product form needs fresh categories.
  const handleTabChange = (id) => {
    setTab(id);

    if (id === "products") {
      reload();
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

  // Clear the new image that was selected from the computer
  const clearSelectedImage = () => {
    setSelectedImage(null);
    setImagePreview("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // "Remove image" button: first remove the new image, then the old one
  const handleRemoveImage = () => {
    if (imagePreview) {
      clearSelectedImage();
    } else {
      setExistingImage("");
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

  // Reset product form and leave edit mode
  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setExistingImage("");
    setFormError("");
    clearSelectedImage();
  };

  // Start editing a product: fill the form with its information
  const handleEdit = (product) => {
    setEditingId(product.id);
    setExistingImage(product.image_url || "");
    setConfirmId(null);
    setFormError("");
    clearSelectedImage();

    setForm({
      name: product.name || "",
      description: product.description || "",
      price: String(product.price ?? ""),
      stock: String(product.stock ?? ""),
      category_id: product.category_id ? String(product.category_id) : "",
    });

    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Add a new product, or save changes of an existing product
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

      // Step 1: Upload the new image (if the admin selected one)
      const uploadedImageUrl = await uploadProductImage();

      // Step 2: Prepare product information.
      // When editing without a new image, keep the old image.
      const productData = {
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        stock: Number(form.stock),
        category_id: form.category_id ? Number(form.category_id) : null,
        image_url: uploadedImageUrl || existingImage || null,
      };

      // Step 3: Save in MySQL
      if (editingId) {
        await api.put(`/products/${editingId}`, productData);
        showToast("Product updated");
      } else {
        await api.post("/products", productData);
        showToast("Product added");
      }

      resetForm();
      reload();
    } catch (err) {
      setFormError(
        err.response?.data?.message || err.message || "Could not save product.",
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

      if (editingId === productId) {
        resetForm();
      }

      reload();
    } catch (err) {
      setConfirmId(null);
      showToast(
        err.response?.data?.message || "Could not delete product.",
        "error",
      );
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
