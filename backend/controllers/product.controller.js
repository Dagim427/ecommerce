import * as productService from "../services/product.service.js";
import { setPaginationHeaders } from "../utils/pagination.js";

export const getProducts = async (req, res) => {
  const { products, total, pagination } = await productService.listProducts(
    req.validatedQuery,
  );

  setPaginationHeaders(res, pagination, total);

  res.status(200).json({
    count: products.length,
    total,
    products,
  });
};

export const getSingleProduct = async (req, res) => {
  const product = await productService.getProduct(req.params.id);

  res.status(200).json({ product });
};

export const addProduct = async (req, res) => {
  const productId = await productService.addProduct(req.body ?? {});

  res.status(201).json({
    message: "Product created successfully",
    productId,
  });
};

export const editProduct = async (req, res) => {
  await productService.editProduct(req.params.id, req.body ?? {});

  res.status(200).json({
    message: "Product updated successfully",
  });
};

export const removeProduct = async (req, res) => {
  await productService.removeProduct(req.params.id);

  res.status(200).json({
    message: "Product deleted successfully",
  });
};

export const uploadProductImage = async (req, res) => {
  const imageUrl = await productService.saveUploadedImage(req.file);

  res.status(201).json({
    message: "Product image uploaded successfully!",
    image_url: imageUrl,
  });
};
