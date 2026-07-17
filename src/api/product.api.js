import apiClient from "./client";

function cleanParams(params = {}) {
  const cleaned = {};
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      cleaned[key] = value;
    }
  });
  return cleaned;
}

function extractList(payload, key) {
  const data = payload?.data;
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.[key])) return data[key];
  return [];
}

function appendIfPresent(formData, key, value) {
  if (value === undefined || value === null || value === "") return;
  formData.append(key, value);
}

// Complex fields (specifications, dimensions, weight, variant attributes) are sent as
// JSON strings inside the multipart body since multer/formidable only sees flat fields —
// the backend is expected to JSON.parse() these on its end.
export function buildProductFormData(values, files = []) {
  const formData = new FormData();

  appendIfPresent(formData, "name", values.name);
  appendIfPresent(formData, "description", values.description);
  appendIfPresent(formData, "price", values.price);
  appendIfPresent(formData, "discountPrice", values.discountPrice);
  appendIfPresent(formData, "stock", values.stock);
  appendIfPresent(formData, "category", values.category);
  appendIfPresent(formData, "brand", values.brand);
  appendIfPresent(formData, "sku", values.sku);
  appendIfPresent(formData, "material", values.material);

  if (values.isFeatured !== undefined) {
    formData.append("isFeatured", values.isFeatured ? "true" : "false");
  }

  (values.tags || []).forEach((tag) => formData.append("tags", tag));
  (values.fitnessGoals || []).forEach((id) => formData.append("fitnessGoals", id));
  (values.sportsType || []).forEach((id) => formData.append("sportsType", id));

  const specifications = (values.specifications || []).filter((row) => row.key?.trim());
  if (specifications.length) {
    formData.append("specifications", JSON.stringify(specifications));
  }

  if (values.dimensions && (values.dimensions.length || values.dimensions.width || values.dimensions.height)) {
    formData.append("dimensions", JSON.stringify(values.dimensions));
  }

  if (values.weight?.value) {
    formData.append("weight", JSON.stringify(values.weight));
  }

  files.forEach((file) => formData.append("images", file));

  return formData;
}

export async function getProducts(params) {
  const response = await apiClient.get("/admin/products", { params: cleanParams(params) });
  return response.data;
}

export async function getProduct(id) {
  const response = await apiClient.get(`/admin/products/${id}`);
  return response.data;
}

export async function createProduct(formData) {
  const response = await apiClient.post("/admin/products", formData);
  return response.data;
}

export async function updateProduct(id, formData) {
  const response = await apiClient.put(`/admin/products/${id}`, formData);
  return response.data;
}

export async function deleteProduct(id) {
  const response = await apiClient.delete(`/admin/products/${id}`);
  return response.data;
}

export async function deleteProductImage(id, imageId) {
  const response = await apiClient.delete(`/admin/products/${id}/images/${imageId}`);
  return response.data;
}

export async function addVariant(id, formData) {
  const response = await apiClient.post(`/admin/products/${id}/variants`, formData);
  return response.data;
}

export async function updateVariant(id, variantId, body) {
  const response = await apiClient.put(`/admin/products/${id}/variants/${variantId}`, body);
  return response.data;
}

export async function deleteVariant(id, variantId) {
  const response = await apiClient.delete(`/admin/products/${id}/variants/${variantId}`);
  return response.data;
}

export async function getCategoryOptions() {
  const response = await apiClient.get("/admin/categories");
  return extractList(response.data, "categories");
}

export async function getBrandOptions() {
  const response = await apiClient.get("/admin/brands");
  return extractList(response.data, "brands");
}

export async function getSportOptions() {
  const response = await apiClient.get("/admin/sports");
  return extractList(response.data, "sports");
}

export async function getFitnessGoalOptions() {
  const response = await apiClient.get("/admin/fitnessGoals");
  return extractList(response.data, "fitnessGoals");
}
