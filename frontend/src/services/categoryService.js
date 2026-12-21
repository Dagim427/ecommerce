import api from "./api";
import { getList } from "./getList";

export const getCategories = async () =>
  getList((await api.get("/categories")).data, "categories");

export const createCategory = (category) => api.post("/categories", category);

export const updateCategory = (id, category) =>
  api.put(`/categories/${id}`, category);

export const deleteCategory = (id) => api.delete(`/categories/${id}`);
