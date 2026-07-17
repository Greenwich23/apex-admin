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

export async function getOrders(params) {
  const response = await apiClient.get("/admin/orders", { params: cleanParams(params) });
  return response.data;
}

export async function getOrderStats() {
  const response = await apiClient.get("/admin/orders/stats");
  return response.data;
}

export async function getOrder(id) {
  const response = await apiClient.get(`/admin/orders/${id}`);
  return response.data;
}

export async function updateOrderStatus(id, orderStatus) {
  const response = await apiClient.put(`/admin/orders/${id}/status`, { orderStatus });
  return response.data;
}

export async function assignTracking(id, payload) {
  const response = await apiClient.put(`/admin/orders/${id}/tracking`, payload);
  return response.data;
}
