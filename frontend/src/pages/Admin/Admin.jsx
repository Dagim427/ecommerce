import { useEffect, useRef, useState } from "react";

import api from "../../services/api";
import styles from "./Admin.module.css";

import AdminCategories from "../../components/AdminCategories/AdminCategories";
import AdminOrders from "../../components/AdminOrders/AdminOrders";

function Admin() {
  // Products and categories
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  // Image upload states
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const fileInputRef = useRef(null);

  // Loading and saving states
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Messages
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Product form
  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
    category_id: "",
  });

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
      setError("Please select a JPG, PNG, or WEBP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be smaller than 5 MB.");
      event.target.value = "";
      return;
    }

    setError("");
    setSuccess("");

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
    setForm({
      name: "",
      description: "",
      price: "",
      stock: "",
      category_id: "",
    });

    handleRemoveImage();
  };

  // Add a new product
  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    // Validate product name
    if (!form.name.trim()) {
      setError("Please enter a product name.");
      return;
    }

    // Validate price
    if (
      form.price === "" ||
      !Number.isFinite(Number(form.price)) ||
      Number(form.price) < 0
    ) {
      setError("Price must be a valid non-negative number.");
      return;
    }

    // Validate stock
    if (
      form.stock === "" ||
      !Number.isInteger(Number(form.stock)) ||
      Number(form.stock) < 0
    ) {
      setError("Stock must be a non-negative whole number.");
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

      setSuccess("Product added successfully!");

      // Step 4: Reset form
      resetForm();

      // Step 5: Refresh products
      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Could not add product.",
      );
    } finally {
      setSaving(false);
    }
  };

  // Delete a product
  const handleDelete = async (productId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?",
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await api.delete(`/products/${productId}`);

      setSuccess("Product deleted successfully!");

      await fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete product.");
    }
  };

  // Loading screen
  if (loading) {
    return (
      <main className={styles.admin}>
        <p>Loading admin dashboard...</p>
      </main>
    );
  }

  return (
    <main className={styles.admin}>
      <h1>Admin Dashboard</h1>

      <p className={styles.subtitle}>Manage your store products.</p>

      {/* Error message */}
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      {/* Success message */}
      {success && (
        <p className={styles.success} role="status">
          {success}
        </p>
      )}

      {/* Add Product Section */}
      <section className={styles.section}>
        <h2>Add New Product</h2>

        <form onSubmit={handleSubmit} className={styles.form}>
          {/* Product Name */}
          <label>
            Product Name
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              maxLength={200}
              required
            />
          </label>

          {/* Description */}
          <label>
            Description
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
            />
          </label>

          {/* Price and Stock */}
          <div className={styles.formRow}>
            <label>
              Price
              <input
                type="number"
                name="price"
                value={form.price}
                onChange={handleChange}
                min="0"
                step="0.01"
                required
              />
            </label>

            <label>
              Stock
              <input
                type="number"
                name="stock"
                value={form.stock}
                onChange={handleChange}
                min="0"
                step="1"
                required
              />
            </label>
          </div>

          {/* Category */}
          <label>
            Category
            <select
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
          </label>

          {/* Local Image Upload */}
          <div className={styles.imageUpload}>
            <label htmlFor="productImage">Product Image</label>

            <input
              ref={fileInputRef}
              id="productImage"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
            />

            <p className={styles.imageHint}>
              JPG, PNG or WEBP. Maximum size: 5 MB.
            </p>

            {/* Image Preview */}
            {imagePreview && (
              <div className={styles.previewContainer}>
                <img
                  src={imagePreview}
                  alt="Selected product preview"
                  className={styles.imagePreview}
                />

                <button
                  type="button"
                  className={styles.removeImageButton}
                  onClick={handleRemoveImage}
                >
                  Remove Image
                </button>
              </div>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className={styles.submitButton}
            disabled={saving}
          >
            {saving ? "Saving Product..." : "Add Product"}
          </button>
        </form>
      </section>

      {/* All Products Section */}
      <section className={styles.section}>
        <h2>All Products ({products.length})</h2>

        {products.length === 0 ? (
          <p>No products found.</p>
        ) : (
          <div className={styles.tableWrapper}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Image</th>
                  <th>Name</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td>{product.id}</td>

                    <td>
                      {product.image_url ? (
                        <img
                          src={
                            product.image_url?.startsWith("http")
                              ? product.image_url
                              : `http://localhost:5000${product.image_url}`
                          }
                          alt={product.name}
                          className={styles.productImage}
                        />
                      ) : (
                        <span>No image</span>
                      )}
                    </td>

                    <td>{product.name}</td>

                    <td>{product.price}</td>

                    <td>{product.stock}</td>

                    <td>
                      <button
                        type="button"
                        className={styles.deleteButton}
                        onClick={() => handleDelete(product.id)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Categories Management */}
      <AdminCategories />

      {/* Orders Management */}
      <AdminOrders />
    </main>
  );
}

export default Admin;
