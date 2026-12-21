import api from "./api";
import { getList } from "./getList";

export const getProducts = async () =>
  getList((await api.get("/products")).data, "products");

// One page of products, with search, category filter and sort done by the
// server. Returns { products, total } where total counts ALL matches.
export const searchProducts = async ({
  search,
  category,
  sort,
  page,
  limit,
}) => {
  const params = {};

  if (search) params.search = search;
  if (category) params.category = category;
  if (sort) params.sort = sort;
  if (page) params.page = page;
  if (limit) params.limit = limit;

  const response = await api.get("/products", { params });
  const products = getList(response.data, "products");

  const total = Number(
    response.data?.total ?? response.headers["x-total-count"] ?? products.length,
  );

  return { products, total };
};

export const getProduct = async (id) => {
  const { data } = await api.get(`/products/${id}`);
  const product = data.product || data;

  if (!product?.id) throw new Error("Product not found.");

  return product;
};

export const createProduct = (product) => api.post("/products", product);

export const updateProduct = (id, product) =>
  api.put(`/products/${id}`, product);

export const deleteProduct = (id) => api.delete(`/products/${id}`);

export const uploadProductImage = async (file) => {
  const formData = new FormData();
  formData.append("image", file);

  const { data } = await api.post("/products/upload", formData);

  if (!data.image_url) {
    throw new Error("Image URL was not returned by the server.");
  }

  return data.image_url;
};
