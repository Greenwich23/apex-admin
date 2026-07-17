import apiClient from "./client";

let hasLoggedDashboardShape = false;

export async function getDashboard() {
  const response = await apiClient.get("/admin/dashboard");

  if (import.meta.env.DEV && !hasLoggedDashboardShape) {
    hasLoggedDashboardShape = true;
    // eslint-disable-next-line no-console
    console.log("[dashboard.api] raw /admin/dashboard response:", response.data);
  }

  return response.data;
}

export async function getLowStock(threshold = 10) {
  const response = await apiClient.get("/admin/dashboard/low-stock", {
    params: { threshold },
  });
  return response.data;
}
