import {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../models/category.model.js";
import { AppError } from "../utils/AppError.js";

export const listCategories = () => getAllCategories();

export const getCategory = async (id) => {
  const category = await getCategoryById(id);

  if (!category) {
    throw new AppError("Category not found", 404);
  }

  return category;
};

export const addCategory = async ({ name, description }) => {
  try {
    return await createCategory(name, description);
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      throw new AppError("This category already exists", 409);
    }

    throw error;
  }
};

export const editCategory = async (id, { name, description }) => {
  const existing = await getCategoryById(id);

  if (!existing) {
    throw new AppError("Category not found", 404);
  }

  try {
    await updateCategory(id, name, description);
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      throw new AppError("Another category already has this name", 409);
    }

    throw error;
  }
};

export const removeCategory = async (id) => {
  const deleted = await deleteCategory(id);

  if (!deleted) {
    throw new AppError("Category not found", 404);
  }
};
