import {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../models/category.model.js";

// Get all categories
export const getCategories = async (req, res) => {
  try {
    const categories = await getAllCategories();

    res.status(200).json(categories);
  } catch (error) {
    res.status(500).json({
      message: "Failed to get categories",
    });
  }
};

// Get one category
export const getSingleCategory = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid category ID",
      });
    }

    const category = await getCategoryById(id);

    if (!category) {
      return res.status(404).json({
        message: "Category not found",
      });
    }

    res.status(200).json(category);
  } catch (error) {
    res.status(500).json({
      message: "Failed to get category",
    });
  }
};

// Add category
export const addCategory = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name || typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        message: "Category name is required",
      });
    }

    if (name.trim().length > 100) {
      return res.status(400).json({
        message: "Category name must be 100 characters or fewer",
      });
    }

    const categoryId = await createCategory(name.trim(), description || null);

    res.status(201).json({
      message: "Category created successfully",
      categoryId,
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        message: "This category already exists",
      });
    }

    res.status(500).json({
      message: "Failed to create category",
    });
  }
};

// Update category
export const editCategory = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { name, description } = req.body;

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid category ID",
      });
    }

    if (!name || typeof name !== "string" || !name.trim()) {
      return res.status(400).json({
        message: "Category name is required",
      });
    }

    if (name.trim().length > 100) {
      return res.status(400).json({
        message: "Category name must be 100 characters or fewer",
      });
    }

    const existing = await getCategoryById(id);

    if (!existing) {
      return res.status(404).json({
        message: "Category not found",
      });
    }

    await updateCategory(id, name.trim(), description || null);

    res.status(200).json({
      message: "Category updated successfully",
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        message: "Another category already has this name",
      });
    }

    res.status(500).json({
      message: "Failed to update category",
    });
  }
};

// Delete category
export const removeCategory = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid category ID",
      });
    }

    const deleted = await deleteCategory(id);

    if (!deleted) {
      return res.status(404).json({
        message: "Category not found",
      });
    }

    res.status(200).json({
      message: "Category deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to delete category",
    });
  }
};
