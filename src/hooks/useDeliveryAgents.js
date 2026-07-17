// hooks/useDeliveryAgents.js
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "../api/client";
import { toast } from "react-toastify";

// Fetch all delivery agents with filters
export const useDeliveryAgents = (filters = {}) => {
  return useQuery({
    queryKey: ["deliveryAgents", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });
      // Updated to match backend route: /api/admin/delivery
      const response = await api.get(`/admin/delivery?${params}`);
      return response.data;
    },
    keepPreviousData: true,
  });
};

// Fetch single delivery agent
export const useDeliveryAgent = (id) => {
  return useQuery({
    queryKey: ["deliveryAgent", id],
    queryFn: async () => {
      // Updated to match backend route: /api/admin/delivery/:id
      const response = await api.get(`/admin/delivery/${id}`);
      return response.data;
    },
    enabled: !!id,
  });
};

// Create delivery agent with photo upload
export const useCreateDeliveryAgent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (formData) => {
      // Updated to match backend route: /api/admin/delivery
      const response = await api.post("/admin/delivery", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["deliveryAgents"]);
      toast.success("Delivery agent created successfully!");
    },
    onError: (error) => {
      const message =
        error.response?.data?.message || "Failed to create delivery agent";
      toast.error(message);
      throw error;
    },
  });
};

// Toggle agent status
export const useToggleAgentStatus = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id) => {
      // Updated to match backend route: /api/admin/delivery/:id/toggle-status
      const response = await api.patch(`/admin/delivery/${id}/toggle-status`);
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries(["deliveryAgent"]);
      queryClient.invalidateQueries(["deliveryAgents"]);
      toast.success(
        `Agent ${data.data.agent.status === "active" ? "activated" : "deactivated"}`,
      );
    },
    onError: (error) => {
      toast.error(
        error.response?.data?.message || "Failed to toggle agent status",
      );
    },
  });
};

// Update delivery agent
export const useUpdateDeliveryAgent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }) => {
      // Updated to match backend route: /api/admin/delivery/:id
      const response = await api.put(`/admin/delivery/${id}`, data, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["deliveryAgents"]);
      queryClient.invalidateQueries(["deliveryAgent"]);
      toast.success("Delivery agent updated successfully!");
    },
    onError: (error) => {
      const message =
        error.response?.data?.message || "Failed to update delivery agent";
      toast.error(message);
      throw error;
    },
  });
};

// Delete delivery agent
export const useDeleteDeliveryAgent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id) => {
      // Updated to match backend route: /api/admin/delivery/:id
      const response = await api.delete(`/admin/delivery/${id}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["deliveryAgents"]);
      toast.success("Delivery agent deleted successfully!");
    },
    onError: (error) => {
      const message =
        error.response?.data?.message || "Failed to delete delivery agent";
      toast.error(message);
      throw error;
    },
  });
};

// Assign order to delivery agent
export const useAssignDeliveryAgent = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ orderId, agentId }) => {
      // Updated to match backend route: /api/admin/delivery/assign
      const response = await api.post("/admin/delivery/assign", {
        orderId,
        agentId,
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["deliveryAgents"]);
      queryClient.invalidateQueries(["orders"]);
      toast.success("Order assigned to delivery agent successfully!");
    },
    onError: (error) => {
      const message =
        error.response?.data?.message ||
        "Failed to assign order to delivery agent";
      toast.error(message);
      throw error;
    },
  });
};

// Get available orders for assignment
export const useAvailableOrders = () => {
  return useQuery({
    queryKey: ["availableOrders"],
    queryFn: async () => {
      const response = await api.get("/orders/available-for-delivery");
      return response.data;
    },
  });
};

export const usePendingDeliveries = (filters = {}) => {
  return useQuery({
    queryKey: ["pendingDeliveries", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, value);
      });
      const response = await api.get(
        `/admin/delivery/pending-verification?${params}`,
      );
      return response.data;
    },
    keepPreviousData: true,
  });
};

// Verify delivery (approve/reject)
export const useVerifyDelivery = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ orderId, action, adminNote }) =>
      api.put(`/admin/delivery/verify/${orderId}`, { action, adminNote }),
    onSuccess: (data) => {
      toast.success(data.data.message || "Delivery verified successfully");
      queryClient.invalidateQueries({ queryKey: ["pendingDeliveries"] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to verify delivery");
    },
  });
};
