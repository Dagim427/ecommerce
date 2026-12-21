import { useState } from "react";

import {
  createCategory,
  deleteCategory,
  updateCategory,
} from "../../services/categoryService";
import { useCategories } from "../../hooks/useProducts";
import { useToast } from "../../context/ToastContext";
import styles from "../../pages/Admin/Admin.module.css";

function AdminCategories() {
  const { showToast } = useToast();

  const { data: categories, loading, error: loadError, reload } = useCategories();
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [confirmId, setConfirmId] = useState(null);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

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
        await updateCategory(editingId, categoryData);
        showToast("Category updated");
      } else {
        await createCategory(categoryData);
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
      await deleteCategory(categoryId);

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
          {(error || loadError) && (
            <p className={styles.error} role="alert">
              {error || loadError}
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
