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

export async function getCoupons(params) {
  const response = await apiClient.get("/admin/coupons", { params: cleanParams(params) });
  return response.data;
}

export async function createCoupon(body) {
  const response = await apiClient.post("/admin/coupons", body);
  return response.data;
}

export async function updateCoupon(id, body) {
  const response = await apiClient.put(`/admin/coupons/${id}`, body);
  return response.data;
}

export async function toggleCoupon(id) {
  const response = await apiClient.patch(`/admin/coupons/${id}/toggle`);
  return response.data;
}

export async function deleteCoupon(id) {
  const response = await apiClient.delete(`/admin/coupons/${id}`);
  return response.data;
}
