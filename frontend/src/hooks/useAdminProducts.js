import { useEffect, useMemo, useRef, useState } from "react";

import {
  createProduct,
  deleteProduct,
  updateProduct,
  uploadProductImage,
} from "../services/productService";
import { useToast } from "../context/ToastContext";
import { useCategories, useProducts } from "./useProducts";

const emptyForm = {
  name: "",
  description: "",
  price: "",
  stock: "",
  category_id: "",
};

export function useAdminProducts() {
  const { showToast } = useToast();

  const productData = useProducts();
  const categoryData = useCategories();

  const products = productData.data;
  const categories = categoryData.data;
  const loading = productData.loading || categoryData.loading;
  const error = productData.error || categoryData.error;

  const reload = () => {
    productData.reload();
    categoryData.reload();
  };

  const [query, setQuery] = useState("");
  const [confirmId, setConfirmId] = useState(null);

  const [editingId, setEditingId] = useState(null);
  const [existingImage, setExistingImage] = useState("");

  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const fileInputRef = useRef(null);
  const formRef = useRef(null);

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const [form, setForm] = useState(emptyForm);

  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const filteredProducts = useMemo(() => {
    const term = query.trim().toLowerCase();

    if (!term) return products;

    return products.filter((product) =>
      product.name.toLowerCase().includes(term),
    );
  }, [products, query]);

  const outOfStock = products.filter((item) => Number(item.stock) <= 0).length;

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previousForm) => ({
      ...previousForm,
      [name]: value,
    }));
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setFormError("Please select a JPG, PNG, or WEBP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setFormError("Image must be smaller than 5 MB.");
      event.target.value = "";
      return;
    }

    setFormError("");

    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const clearSelectedImage = () => {
    setSelectedImage(null);
    setImagePreview("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleRemoveImage = () => {
    if (imagePreview) {
      clearSelectedImage();
    } else {
      setExistingImage("");
    }
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
    setExistingImage("");
    setFormError("");
    clearSelectedImage();
  };

  const handleEdit = (product) => {
    setEditingId(product.id);
    setExistingImage(product.image_url || "");
    setConfirmId(null);
    setFormError("");
    clearSelectedImage();

    setForm({
      name: product.name || "",
      description: product.description || "",
      price: String(product.price ?? ""),
      stock: String(product.stock ?? ""),
      category_id: product.category_id ? String(product.category_id) : "",
    });

    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setFormError("");

    if (!form.name.trim()) {
      setFormError("Please enter a product name.");
      return;
    }

    if (
      form.price === "" ||
      !Number.isFinite(Number(form.price)) ||
      Number(form.price) < 0
    ) {
      setFormError("Price must be a valid non-negative number.");
      return;
    }

    if (
      form.stock === "" ||
      !Number.isInteger(Number(form.stock)) ||
      Number(form.stock) < 0
    ) {
      setFormError("Stock must be a non-negative whole number.");
      return;
    }

    try {
      setSaving(true);

      const uploadedImageUrl = selectedImage
        ? await uploadProductImage(selectedImage)
        : null;

      const productData = {
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        stock: Number(form.stock),
        category_id: form.category_id ? Number(form.category_id) : null,
        image_url: uploadedImageUrl || existingImage || null,
      };

      if (editingId) {
        await updateProduct(editingId, productData);
        showToast("Product updated");
      } else {
        await createProduct(productData);
        showToast("Product added");
      }

      resetForm();
      reload();
    } catch (err) {
      setFormError(
        err.response?.data?.message || err.message || "Could not save product.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (productId) => {
    try {
      await deleteProduct(productId);

      showToast("Product deleted");
      setConfirmId(null);

      if (editingId === productId) {
        resetForm();
      }

      reload();
    } catch (err) {
      setConfirmId(null);
      showToast(
        err.response?.data?.message || "Could not delete product.",
        "error",
      );
    }
  };

  return {
    products,
    categories,
    loading,
    error,
    reload,
    query,
    setQuery,
    confirmId,
    setConfirmId,
    editingId,
    existingImage,
    imagePreview,
    fileInputRef,
    formRef,
    saving,
    formError,
    form,
    filteredProducts,
    outOfStock,
    handleChange,
    handleImageChange,
    handleRemoveImage,
    resetForm,
    handleEdit,
    handleSubmit,
    handleDelete,
  };
}
