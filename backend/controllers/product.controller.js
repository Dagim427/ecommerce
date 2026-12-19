import {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../models/product.model.js";

import db from "../config/database.js";

// Validate product input
const validateProduct = (data) => {
  const { name, price, stock, category_id } = data;

  if (typeof name !== "string" || !name.trim() || name.trim().length > 200) {
    return "Valid product name is required (max 200 characters)";
  }

  if (
    price === undefined ||
    price === null ||
    price === "" ||
    !Number.isFinite(Number(price)) ||
    Number(price) < 0
  ) {
    return "Valid non-negative price is required";
  }

  if (
    stock === undefined ||
    !Number.isInteger(Number(stock)) ||
    Number(stock) < 0
  ) {
    return "Stock must be a non-negative whole number";
  }

  if (
    category_id !== null &&
    category_id !== undefined &&
    category_id !== "" &&
    (!Number.isInteger(Number(category_id)) || Number(category_id) <= 0)
  ) {
    return "Invalid category ID";
  }

  return null;
};

// GET ALL PRODUCTS
export const getProducts = async (req, res) => {
  try {
    const products = await getAllProducts();

    res.status(200).json({
      count: products.length,
      products,
    });
  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      message: "Failed to retrieve products",
    });
  }
};

// GET SINGLE PRODUCT
export const getSingleProduct = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    const product = await getProductById(id);

    if (!product) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    res.status(200).json({ product });
  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      message: "Failed to retrieve product",
    });
  }
};

// ADD PRODUCT
export const addProduct = async (req, res) => {
  try {
    const errorMessage = validateProduct(req.body);

    if (errorMessage) {
      return res.status(400).json({
        message: errorMessage,
      });
    }

    const product = {
      category_id: req.body.category_id || null,
      name: req.body.name.trim(),
      description: req.body.description || "",
      price: Number(req.body.price),
      stock: Number(req.body.stock),
      image_url: req.body.image_url || null,
    };

    const productId = await createProduct(product);

    res.status(201).json({
      message: "Product created successfully",
      productId,
    });
  } catch (error) {
    console.error(error.message);

    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json({
        message: "Category does not exist",
      });
    }

    res.status(500).json({
      message: "Failed to create product",
    });
  }
};

// UPDATE PRODUCT
export const editProduct = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    const errorMessage = validateProduct(req.body);

    if (errorMessage) {
      return res.status(400).json({
        message: errorMessage,
      });
    }

    const product = {
      category_id: req.body.category_id || null,
      name: req.body.name.trim(),
      description: req.body.description || "",
      price: Number(req.body.price),
      stock: Number(req.body.stock),
      image_url: req.body.image_url || null,
    };

    const affectedRows = await updateProduct(id, product);

    if (affectedRows === 0) {
      const existing = await getProductById(id);

      if (!existing) {
        return res.status(404).json({
          message: "Product not found",
        });
      }
    }

    res.status(200).json({
      message: "Product updated successfully",
    });
  } catch (error) {
    console.error(error.message);

    if (error.code === "ER_NO_REFERENCED_ROW_2") {
      return res.status(400).json({
        message: "Category does not exist",
      });
    }

    res.status(500).json({
      message: "Failed to update product",
    });
  }
};

// DELETE PRODUCT
export const removeProduct = async (req, res) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        message: "Invalid product ID",
      });
    }

    const affectedRows = await deleteProduct(id);

    if (affectedRows === 0) {
      return res.status(404).json({
        message: "Product not found",
      });
    }

    res.status(200).json({
      message: "Product deleted successfully",
    });
  } catch (error) {
    console.error(error.message);

    res.status(500).json({
      message: "Failed to delete product",
    });
  }
};

export const uploadProductImage = (req, res) => {
  if (!req.file) {
    return res.status(400).json({
      message: "Please select an image to upload.",
    });
  }

  const imageUrl = `/uploads/products/${req.file.filename}`;

  return res.status(201).json({
    message: "Product image uploaded successfully!",
    image_url: imageUrl,
  });
};
