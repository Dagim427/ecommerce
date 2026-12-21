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
import { getPagination } from "../utils/pagination.js";
import { deleteUploadedImage } from "../utils/uploadFiles.js";
import { uploadToCloudinary, useCloudinary } from "../utils/cloudinary.js";
import { unlink } from "fs/promises";

// The database says the category id does not exist.
const isMissingCategory = (error) => error.code === "ER_NO_REFERENCED_ROW_2";

// Delete an old image file, but only when no other product still uses it.
const removeImageIfUnused = async (imageUrl) => {
  if (!imageUrl) return;

  if ((await countProductsUsingImage(imageUrl)) === 0) {
    await deleteUploadedImage(imageUrl);
  }
};

// Products. The query can hold search, category, sort, page and limit.
// Without page and limit the whole (filtered) list is returned.
export const listProducts = async (query) => {
  const pagination = getPagination(query);
  const filters = { search: query?.search, category: query?.category };

  const [products, total] = await Promise.all([
    getAllProducts(pagination, filters, query?.sort),
    pagination ? countProducts(filters) : null,
  ]);

  return { products, total: total ?? products.length, pagination };
};

export const getProduct = async (id) => {
  const product = await getProductById(id);

  if (!product) {
    throw new AppError("Product not found", 404);
  }

  return product;
};

export const addProduct = async (product) => {
  try {
    return await createProduct(product);
  } catch (error) {
    if (isMissingCategory(error)) {
      throw new AppError("Category does not exist", 400);
    }

    throw error;
  }
};

export const editProduct = async (id, product) => {
  const existing = await getProductById(id);

  if (!existing) {
    throw new AppError("Product not found", 404);
  }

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

export const removeProduct = async (id) => {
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

// Store the image that multer saved and return its address.
export const saveUploadedImage = async (file) => {
  if (!file) {
    throw new AppError("Please select an image to upload.", 400);
  }

  if (!useCloudinary) return `/uploads/products/${file.filename}`;

  try {
    return await uploadToCloudinary(file.path);
  } finally {
    // The copy on this server is not needed any more.
    await unlink(file.path).catch(() => {});
  }
};
