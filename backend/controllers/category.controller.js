import * as categoryService from "../services/category.service.js";

export const getCategories = async (req, res) => {
  const categories = await categoryService.listCategories();

  res.status(200).json(categories);
};

export const getSingleCategory = async (req, res) => {
  const category = await categoryService.getCategory(req.params.id);

  res.status(200).json(category);
};

export const addCategory = async (req, res) => {
  const categoryId = await categoryService.addCategory(req.body ?? {});

  res.status(201).json({
    message: "Category created successfully",
    categoryId,
  });
};

export const editCategory = async (req, res) => {
  await categoryService.editCategory(req.params.id, req.body ?? {});

  res.status(200).json({
    message: "Category updated successfully",
  });
};

export const removeCategory = async (req, res) => {
  await categoryService.removeCategory(req.params.id);

  res.status(200).json({
    message: "Category deleted successfully",
  });
};
