import { useEffect, useState } from "react";

import api from "../../services/api";
import { useToast } from "../../context/ToastContext";
import styles from "../../pages/Admin/Admin.module.css";

function AdminCategories() {
  const { showToast } = useToast();

  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [confirmId, setConfirmId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Change this number to load the categories again.
  const [reloadKey, setReloadKey] = useState(0);
  const reload = () => setReloadKey((key) => key + 1);

  useEffect(() => {
    let ignore = false;

    const loadCategories = async () => {
      try {
        const response = await api.get("/categories");

        const data = Array.isArray(response.data)
          ? response.data
          : response.data.categories;

        if (!Array.isArray(data)) {
          throw new Error("Invalid categories response.");
        }

        if (!ignore) {
          setCategories(data);
          setError("");
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Could not load categories.",
          );
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadCategories();

    return () => {
      ignore = true;
    };
  }, [reloadKey]);

  const resetForm = () => {
    setName("");
    setDescription("");
    setEditingId(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");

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
        showToast("Category updated");
      } else {
        await api.post("/categories", categoryData);
        showToast("Category added");
      }

      resetForm();
      reload();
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
  };

  const handleDelete = async (categoryId) => {
    try {
      await api.delete(`/categories/${categoryId}`);

      showToast("Category deleted");
      setConfirmId(null);

      if (editingId === categoryId) {
        resetForm();
      }

      reload();
    } catch (err) {
      setConfirmId(null);
      showToast(
        err.response?.data?.message || "Could not delete category.",
        "error",
      );
    }
  };

  return (
    <div className={styles.twoColumns}>
      <section className={styles.card}>
        <h2>{editingId ? "Edit category" : "Add category"}</h2>

        <form onSubmit={handleSubmit} className={styles.stackForm}>
          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}

          <div className={styles.field}>
            <label htmlFor="categoryName">Category name</label>
            <input
              id="categoryName"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength="100"
              required
            />
          </div>

          <div className={styles.field}>
            <label htmlFor="categoryDescription">Description</label>
            <textarea
              id="categoryDescription"
              rows="3"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </div>

          <div className={styles.buttonRow}>
            <button
              type="submit"
              className={styles.primaryButton}
              disabled={saving}
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Update category"
                  : "Add category"}
            </button>

            {editingId && (
              <button
                type="button"
                className={styles.ghostButton}
                onClick={resetForm}
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className={styles.card}>
        <h2>All categories ({categories.length})</h2>

        {loading ? (
          <div className={`${styles.skeleton} ${styles.skeletonPanel}`} />
        ) : categories.length === 0 ? (
          <p className={styles.empty}>No categories yet.</p>
        ) : (
          <ul className={styles.list}>
            {categories.map((category) => (
              <li key={category.id} className={styles.listItem}>
                <div>
                  <strong>{category.name}</strong>
                  <small>{category.description || "No description"}</small>
                </div>

                {confirmId === category.id ? (
                  <div className={styles.confirm}>
                    <span>Delete?</span>

                    <button
                      type="button"
                      className={styles.dangerButton}
                      onClick={() => handleDelete(category.id)}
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
                      onClick={() => handleEdit(category)}
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      className={styles.dangerLink}
                      onClick={() => setConfirmId(category.id)}
                    >
                      Delete
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

export default AdminCategories;
