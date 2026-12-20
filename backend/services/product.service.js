import {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../models/product.model.js";
import { AppError } from "../utils/AppError.js";
import { parseId } from "../utils/parseId.js";

// Check the product form. Throws a 400 error when something is wrong.
const checkProduct = ({ name, price, stock, category_id }) => {
  if (typeof name !== "string" || !name.trim() || name.trim().length > 200) {
    throw new AppError(
      "Valid product name is required (max 200 characters)",
      400,
    );
  }

  if (
    price === undefined ||
    price === null ||
    price === "" ||
    !Number.isFinite(Number(price)) ||
    Number(price) < 0
  ) {
    throw new AppError("Valid non-negative price is required", 400);
  }

  if (
    stock === undefined ||
    !Number.isInteger(Number(stock)) ||
    Number(stock) < 0
  ) {
    throw new AppError("Stock must be a non-negative whole number", 400);
  }

  if (
    category_id !== null &&
    category_id !== undefined &&
    category_id !== "" &&
    (!Number.isInteger(Number(category_id)) || Number(category_id) <= 0)
  ) {
    throw new AppError("Invalid category ID", 400);
  }
};

// Clean the form values before they are saved.
const buildProduct = (body) => ({
  category_id: body.category_id || null,
  name: body.name.trim(),
  description: body.description || "",
  price: Number(body.price),
  stock: Number(body.stock),
  image_url: body.image_url || null,
});

// The database says the category id does not exist.
const isMissingCategory = (error) => error.code === "ER_NO_REFERENCED_ROW_2";

export const listProducts = () => getAllProducts();

export const getProduct = async (rawId) => {
  const id = parseId(rawId, "Invalid product ID");

  const product = await getProductById(id);

  if (!product) {
    throw new AppError("Product not found", 404);
  }

  return product;
};

export const addProduct = async (body = {}) => {
  checkProduct(body);

  try {
    return await createProduct(buildProduct(body));
  } catch (error) {
    if (isMissingCategory(error)) {
      throw new AppError("Category does not exist", 400);
    }

    throw error;
  }
};

export const editProduct = async (rawId, body = {}) => {
  const id = parseId(rawId, "Invalid product ID");

  checkProduct(body);

  try {
    const affectedRows = await updateProduct(id, buildProduct(body));

    // MySQL says 0 rows changed when nothing was different.
    // Then we check that the product really exists.
    if (affectedRows === 0) {
      const existing = await getProductById(id);

      if (!existing) {
        throw new AppError("Product not found", 404);
      }
    }
  } catch (error) {
    if (isMissingCategory(error)) {
      throw new AppError("Category does not exist", 400);
    }

    throw error;
  }
};

export const removeProduct = async (rawId) => {
  const id = parseId(rawId, "Invalid product ID");

  const affectedRows = await deleteProduct(id);

  if (affectedRows === 0) {
    throw new AppError("Product not found", 404);
  }
};

// Address of the image that multer saved on the server.
export const getUploadedImageUrl = (file) => {
  if (!file) {
    throw new AppError("Please select an image to upload.", 400);
  }

  return `/uploads/products/${file.filename}`;
};
