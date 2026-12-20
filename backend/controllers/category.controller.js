import * as categoryService from "../services/category.service.js";

// Get all categories
export const getCategories = async (req, res) => {
  const categories = await categoryService.listCategories();

  res.status(200).json(categories);
};

// Get one category
export const getSingleCategory = async (req, res) => {
  const category = await categoryService.getCategory(req.params.id);

  res.status(200).json(category);
};

// Add category
export const addCategory = async (req, res) => {
  const categoryId = await categoryService.addCategory(req.body ?? {});

  res.status(201).json({
    message: "Category created successfully",
    categoryId,
  });
};

// Update category
export const editCategory = async (req, res) => {
  await categoryService.editCategory(req.params.id, req.body ?? {});

  res.status(200).json({
    message: "Category updated successfully",
  });
};

// Delete category
export const removeCategory = async (req, res) => {
  await categoryService.removeCategory(req.params.id);

  res.status(200).json({
    message: "Category deleted successfully",
  });
};
