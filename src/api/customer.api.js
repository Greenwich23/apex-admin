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

export async function getCustomers(params) {
  const response = await apiClient.get("/admin/customers", { params: cleanParams(params) });
  return response.data;
}

export async function getCustomer(id) {
  const response = await apiClient.get(`/admin/customers/${id}`);
  return response.data;
}

export async function toggleCustomerStatus(id) {
  const response = await apiClient.patch(`/admin/customers/${id}/toggle-status`);
  return response.data;
}
