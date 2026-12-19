import { useEffect, useState } from "react";
import api from "../../services/api";
import styles from "./AdminCategories.module.css";

function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchCategories = async () => {
    try {
      setError("");

      const response = await api.get("/categories");

      const data = Array.isArray(response.data)
        ? response.data
        : response.data.categories;

      if (!Array.isArray(data)) {
        throw new Error("Invalid categories response.");
      }

      setCategories(data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Could not load categories.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const resetForm = () => {
    setName("");
    setDescription("");
    setEditingId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!name.trim()) {
      setError("Category name is required.");
      return;
    }

    const categoryData = {
      name: name.trim(),
      description: description.trim(),
    };

    try {
      setSaving(true);

      if (editingId) {
        await api.put(`/categories/${editingId}`, categoryData);

        setSuccess("Category updated successfully!");
      } else {
        await api.post("/categories", categoryData);

        setSuccess("Category created successfully!");
      }

      resetForm();
      await fetchCategories();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save category.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (category) => {
    setEditingId(category.id);
    setName(category.name);
    setDescription(category.description || "");

    setError("");
    setSuccess("");
  };

  const handleDelete = async (categoryId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this category?",
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await api.delete(`/categories/${categoryId}`);

      setSuccess("Category deleted successfully!");

      if (editingId === categoryId) {
        resetForm();
      }

      await fetchCategories();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete category.");
    }
  };

  return (
    <section className={styles.container}>
      <h2>Manage Categories</h2>

      {error && <p className={styles.error}>{error}</p>}

      {success && <p className={styles.success}>{success}</p>}

      <form onSubmit={handleSubmit} className={styles.form}>
        <h3>{editingId ? "Edit Category" : "Add Category"}</h3>

        <label>
          Category Name
          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength="100"
            required
          />
        </label>

        <label>
          Description
          <textarea
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </label>

        <div className={styles.actions}>
          <button type="submit" disabled={saving}>
            {saving
              ? "Saving..."
              : editingId
                ? "Update Category"
                : "Add Category"}
          </button>

          {editingId && (
            <button
              type="button"
              className={styles.cancelButton}
              onClick={resetForm}
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className={styles.categoryList}>
        <h3>All Categories</h3>

        {loading ? (
          <p>Loading categories...</p>
        ) : categories.length === 0 ? (
          <p>No categories found.</p>
        ) : (
          categories.map((category) => (
            <article key={category.id} className={styles.category}>
              <div>
                <h4>{category.name}</h4>
                <p>{category.description || "No description"}</p>
              </div>

              <div className={styles.actions}>
                <button type="button" onClick={() => handleEdit(category)}>
                  Edit
                </button>

                <button
                  type="button"
                  className={styles.deleteButton}
                  onClick={() => handleDelete(category.id)}
                >
                  Delete
                </button>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}

export default AdminCategories;
