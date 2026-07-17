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

export async function getReturns(params) {
  const response = await apiClient.get("/admin/returns", { params: cleanParams(params) });
  return response.data;
}

export async function resolveReturn(id, body) {
  const response = await apiClient.put(`/admin/returns/${id}/resolve`, body);
  return response.data;
}
