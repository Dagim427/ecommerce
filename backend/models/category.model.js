import db from "../config/database.js";

// Get all categories
export const getAllCategories = async () => {
  const [rows] = await db.execute("SELECT * FROM categories ORDER BY id DESC");

  return rows;
};

// Get one category
export const getCategoryById = async (id) => {
  const [rows] = await db.execute("SELECT * FROM categories WHERE id = ?", [
    id,
  ]);

  return rows[0];
};

// Create category
export const createCategory = async (name, description) => {
  const [result] = await db.execute(
    `INSERT INTO categories (name, description)
         VALUES (?, ?)`,
    [name, description],
  );

  return result.insertId;
};

// Update category
export const updateCategory = async (id, name, description) => {
  const [result] = await db.execute(
    `UPDATE categories
         SET name = ?, description = ?
         WHERE id = ?`,
    [name, description, id],
  );

  return result.affectedRows;
};

// Delete category
export const deleteCategory = async (id) => {
  const [result] = await db.execute("DELETE FROM categories WHERE id = ?", [
    id,
  ]);

  return result.affectedRows;
};
