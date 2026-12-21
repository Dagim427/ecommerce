import {
  getAllProducts,
  countProducts,
  countProductsUsingImage,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../models/product.model.js";
import { AppError } from "../utils/AppError.js";
import { parseId } from "../utils/parseId.js";
import { getPagination } from "../utils/pagination.js";
import { deleteUploadedImage } from "../utils/uploadFiles.js";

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

// Delete an old image file, but only when no other product still uses it.
const removeImageIfUnused = async (imageUrl) => {
  if (!imageUrl) return;

  if ((await countProductsUsingImage(imageUrl)) === 0) {
    await deleteUploadedImage(imageUrl);
  }
};

// All products. Pass { page, limit } to get one page.
export const listProducts = async (query) => {
  const pagination = getPagination(query);

  const [products, total] = await Promise.all([
    getAllProducts(pagination),
    pagination ? countProducts() : null,
  ]);

  return { products, total: total ?? products.length, pagination };
};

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

  const existing = await getProductById(id);

  if (!existing) {
    throw new AppError("Product not found", 404);
  }

  const product = buildProduct(body);

  try {
    await updateProduct(id, product);
  } catch (error) {
    if (isMissingCategory(error)) {
      throw new AppError("Category does not exist", 400);
    }

    throw error;
  }

  // The image was replaced, so the old file is no longer needed.
  if (existing.image_url !== product.image_url) {
    await removeImageIfUnused(existing.image_url);
  }
};

export const removeProduct = async (rawId) => {
  const id = parseId(rawId, "Invalid product ID");

  const existing = await getProductById(id);

  if (!existing) {
    throw new AppError("Product not found", 404);
  }

  const affectedRows = await deleteProduct(id);

  if (affectedRows === 0) {
    throw new AppError("Product not found", 404);
  }

  await removeImageIfUnused(existing.image_url);
};

// Address of the image that multer saved on the server.
export const getUploadedImageUrl = (file) => {
  if (!file) {
    throw new AppError("Please select an image to upload.", 400);
  }

  return `/uploads/products/${file.filename}`;
};
