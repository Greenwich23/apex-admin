import apiClient from "./client";

function extractList(payload, key) {
  const data = payload?.data;
  if (Array.isArray(data?.[key])) return data[key];
  if (Array.isArray(data)) return data;
  console.warn(`[catalog.api] Unexpected list shape for "${key}":`, payload);
  return [];
}

export function buildFormData(values, fileField, file) {
  const formData = new FormData();
  if (values.name !== undefined) formData.append("name", values.name);
  if (values.description) formData.append("description", values.description);
  if (file) formData.append(fileField, file);
  return formData;
}

function makeApi(resource, listKey) {
  return {
    async list() {
      const response = await apiClient.get(`/admin/${resource}`);
      return extractList(response.data, listKey);
    },
    async create(payload) {
      const response = await apiClient.post(`/admin/${resource}`, payload);
      return response.data;
    },
    async update(id, payload) {
      const response = await apiClient.put(`/admin/${resource}/${id}`, payload);
      return response.data;
    },
    async remove(id) {
      const response = await apiClient.delete(`/admin/${resource}/${id}`);
      return response.data;
    },
  };
}

export const categoriesApi = makeApi("categories", "categories");
export const brandsApi = makeApi("brands", "brands");
export const sportsApi = makeApi("sports", "sports");
export const fitnessGoalsApi = makeApi("fitnessGoals", "goals");
