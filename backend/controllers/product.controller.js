import * as productService from "../services/product.service.js";

// GET ALL PRODUCTS
export const getProducts = async (req, res) => {
  const products = await productService.listProducts();

  res.status(200).json({
    count: products.length,
    products,
  });
};

// GET SINGLE PRODUCT
export const getSingleProduct = async (req, res) => {
  const product = await productService.getProduct(req.params.id);

  res.status(200).json({ product });
};

// ADD PRODUCT
export const addProduct = async (req, res) => {
  const productId = await productService.addProduct(req.body ?? {});

  res.status(201).json({
    message: "Product created successfully",
    productId,
  });
};

// UPDATE PRODUCT
export const editProduct = async (req, res) => {
  await productService.editProduct(req.params.id, req.body ?? {});

  res.status(200).json({
    message: "Product updated successfully",
  });
};

// DELETE PRODUCT
export const removeProduct = async (req, res) => {
  await productService.removeProduct(req.params.id);

  res.status(200).json({
    message: "Product deleted successfully",
  });
};

// UPLOAD PRODUCT IMAGE
export const uploadProductImage = (req, res) => {
  const imageUrl = productService.getUploadedImageUrl(req.file);

  res.status(201).json({
    message: "Product image uploaded successfully!",
    image_url: imageUrl,
  });
};
