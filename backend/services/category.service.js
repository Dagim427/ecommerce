import {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../models/category.model.js";
import { AppError } from "../utils/AppError.js";
import { parseId } from "../utils/parseId.js";

const checkName = (name) => {
  if (!name || typeof name !== "string" || !name.trim()) {
    throw new AppError("Category name is required", 400);
  }

  if (name.trim().length > 100) {
    throw new AppError("Category name must be 100 characters or fewer", 400);
  }
};

export const listCategories = () => getAllCategories();

export const getCategory = async (rawId) => {
  const id = parseId(rawId, "Invalid category ID");

  const category = await getCategoryById(id);

  if (!category) {
    throw new AppError("Category not found", 404);
  }

  return category;
};

export const addCategory = async ({ name, description } = {}) => {
  checkName(name);

  try {
    return await createCategory(name.trim(), description || null);
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      throw new AppError("This category already exists", 409);
    }

    throw error;
  }
};

export const editCategory = async (rawId, { name, description } = {}) => {
  const id = parseId(rawId, "Invalid category ID");

  checkName(name);

  const existing = await getCategoryById(id);

  if (!existing) {
    throw new AppError("Category not found", 404);
  }

  try {
    await updateCategory(id, name.trim(), description || null);
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      throw new AppError("Another category already has this name", 409);
    }

    throw error;
  }
};

export const removeCategory = async (rawId) => {
  const id = parseId(rawId, "Invalid category ID");

  const deleted = await deleteCategory(id);

  if (!deleted) {
    throw new AppError("Category not found", 404);
  }
};
