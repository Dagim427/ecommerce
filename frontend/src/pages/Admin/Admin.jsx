import { useEffect, useState } from "react";
import api from "../../services/api";
import styles from "./Admin.module.css";
import AdminCategories from "../../components/AdminCategories/AdminCategories";
import AdminOrders from "../../components/AdminOrders/AdminOrders";

function Admin() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
    category_id: "",
    image_url: "",
  });

  // Load products and categories from the backend.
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
          "Could not load admin data.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Update form values.
  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previousForm) => ({
      ...previousForm,
      [name]: value,
    }));
  };

  // Add a new product.
  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.name.trim() || form.price === "" || form.stock === "") {
      setError("Please fill in the product name, price and stock.");
      return;
    }

    if (!Number.isFinite(Number(form.price)) || Number(form.price) < 0) {
      setError("Price must be a valid non-negative number.");
      return;
    }

    if (!Number.isInteger(Number(form.stock)) || Number(form.stock) < 0) {
      setError("Stock must be a non-negative whole number.");
      return;
    }

    const productData = {
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      stock: Number(form.stock),
      category_id: form.category_id ? Number(form.category_id) : null,
      image_url: form.image_url.trim() || null,
    };

    try {
      setSaving(true);

      await api.post("/products", productData);

      setSuccess("Product added successfully!");

      setForm({
        name: "",
        description: "",
        price: "",
        stock: "",
        category_id: "",
        image_url: "",
      });

      await fetchData();
    } catch (err) {
      setError(err.response?.data?.message || "Could not add product.");
    } finally {
      setSaving(false);
    }
  };

  // Delete a product.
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

  if (loading) {
    return <main className={styles.admin}>Loading admin dashboard...</main>;
  }

  return (
    <main className={styles.admin}>
      <h1>Admin Dashboard</h1>
      <p className={styles.subtitle}>Manage your store products.</p>

      {error && <p className={styles.error}>{error}</p>}

      {success && <p className={styles.success}>{success}</p>}

      <section className={styles.section}>
        <h2>Add New Product</h2>

        <form onSubmit={handleSubmit} className={styles.form}>
          <label>
            Product Name
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              maxLength="200"
              required
            />
          </label>

          <label>
            Description
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
            />
          </label>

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

          <label>
            Image URL
            <input
              type="url"
              name="image_url"
              value={form.image_url}
              onChange={handleChange}
              placeholder="https://example.com/image.jpg"
            />
          </label>

          <button type="submit" disabled={saving}>
            {saving ? "Adding..." : "Add Product"}
          </button>
        </form>
      </section>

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
      <AdminCategories />
      
      <AdminOrders />
    </main>
  );
}

export default Admin;
